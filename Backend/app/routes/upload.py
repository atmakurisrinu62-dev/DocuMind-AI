
from fastapi import APIRouter, UploadFile, File, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from fastapi.responses import FileResponse

import os
import uuid
import logging

from app.models.database import get_db
from app.models.document import Document
from app.routes.auth import get_current_user

from app.services.pdf_service import extract_pages
from app.services.chunk_service import iter_chunks

from app.services.embedding_service import iter_embedding_batches

from app.services.vector_service import (
    create_empty_document_faiss_index,
    add_embeddings_to_index,
    save_document_faiss_index,
    delete_document_faiss_index,
)

from app.utils.storage import (
    save_document_chunks,
    delete_document_chunks,
)


router = APIRouter()

logger = logging.getLogger(__name__)

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)


# Configurable upload limit (default: 500 MB)
MAX_FILE_SIZE = int(
    os.getenv("MAX_UPLOAD_SIZE_MB", "500")
) * 1024 * 1024

UPLOAD_CHUNK_SIZE = 1024 * 1024

PROCESSING_BATCH_SIZE = 32

EMBEDDING_DIMENSION = 384


# =========================
# Rename Request Schema
# =========================

class RenameRequest(BaseModel):
    filename: str


# =========================
# Upload PDF
# =========================

@router.post("/upload")
async def upload_pdf(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    user=Depends(get_current_user),
):

    original_filename = os.path.basename(
        (file.filename or "").replace("\\", "/")
    )

    if not original_filename:
        raise HTTPException(
            status_code=400,
            detail="Invalid filename"
        )

    if not original_filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are allowed"
        )

    unique_filename = f"{uuid.uuid4().hex}.pdf"

    file_path = os.path.join(
        UPLOAD_DIR,
        unique_filename
    )

    document = None

    try:

        # ==================================
        # 1. Stream PDF to disk
        # ==================================

        total_file_size = 0

        with open(file_path, "wb") as destination:

            first_chunk = await file.read(
                UPLOAD_CHUNK_SIZE
            )

            if not first_chunk:
                raise HTTPException(
                    status_code=400,
                    detail="Uploaded PDF is empty"
                )

            if not first_chunk.startswith(b"%PDF-"):
                raise HTTPException(
                    status_code=400,
                    detail="Invalid PDF file"
                )

            current_chunk = first_chunk

            while current_chunk:

                total_file_size += len(current_chunk)

                if total_file_size > MAX_FILE_SIZE:
                    raise HTTPException(
                        status_code=413,
                        detail=(
                            f"PDF exceeds the maximum upload "
                            f"size of {MAX_FILE_SIZE // (1024 * 1024)} MB"
                        )
                    )

                destination.write(current_chunk)

                current_chunk = await file.read(
                    UPLOAD_CHUNK_SIZE
                )

        # ==================================
        # 2. Create database record
        # ==================================

        document = Document(
            filename=original_filename,
            file_path=file_path,
            user_id=user.id
        )

        db.add(document)
        db.commit()
        db.refresh(document)

        # ==================================
        # 3. Initialize FAISS index
        # ==================================

        index = create_empty_document_faiss_index(
            dimension=EMBEDDING_DIMENSION
        )

        stats = {
            "characters": 0,
            "total_chunks": 0
        }

        # ==================================
        # 4. Track extracted characters
        # ==================================

        def tracked_pages():

            for page in extract_pages(file_path):

                stats["characters"] += len(
                    page["text"]
                )

                yield page

        # ==================================
        # 5. Generate and process chunks
        # ==================================

        def processed_chunks():

            chunk_batch = []

            def process_batch(batch):

                texts = (
                    chunk["text"]
                    for chunk in batch
                )

                embedding_batches = iter_embedding_batches(
                    texts,
                    batch_size=PROCESSING_BATCH_SIZE
                )

                embeddings = next(
                    embedding_batches,
                    None
                )

                if embeddings is None:
                    raise ValueError(
                        "Embedding generation failed"
                    )

                if len(embeddings) != len(batch):
                    raise ValueError(
                        "Embedding count mismatch"
                    )

                add_embeddings_to_index(
                    index,
                    embeddings
                )

                for chunk in batch:
                    stats["total_chunks"] += 1
                    yield chunk

            for chunk in iter_chunks(
                tracked_pages()
            ):

                chunk_batch.append(chunk)

                if len(chunk_batch) >= PROCESSING_BATCH_SIZE:

                    yield from process_batch(
                        chunk_batch
                    )

                    chunk_batch = []

            # Process remaining chunks
            if chunk_batch:

                yield from process_batch(
                    chunk_batch
                )

        # ==================================
        # 6. Save chunks incrementally
        # ==================================

        save_document_chunks(
            user.id,
            document.id,
            processed_chunks()
        )

        if stats["total_chunks"] == 0:
            raise ValueError(
                "No readable text found in this PDF"
            )

        # ==================================
        # 7. Save FAISS index
        # ==================================

        save_document_faiss_index(
            user.id,
            document.id,
            index
        )

        # ==================================
        # 8. Return existing API response
        # ==================================

        return {
            "id": document.id,
            "filename": document.filename,
            "file_path": document.file_path,
            "characters": stats["characters"],
            "total_chunks": stats["total_chunks"],
            "embedding_dimension": index.d,
            "vectors_stored": index.ntotal
        }

    except Exception as error:

        logger.exception(
            "PDF upload or processing failed"
        )

        # ==================================
        # 9. Cleanup after failure
        # ==================================

        try:
            if document is not None:

                delete_document_chunks(
                    user.id,
                    document.id
                )

                delete_document_faiss_index(
                    user.id,
                    document.id
                )

                db.delete(document)
                db.commit()

        except Exception:
            db.rollback()

            logger.exception(
                "Database and RAG cleanup failed"
            )

        if os.path.exists(file_path):
            try:
                os.remove(file_path)
            except OSError:
                logger.exception(
                    "Failed to remove uploaded PDF"
                )

        if isinstance(error, HTTPException):
            raise error

        if isinstance(error, ValueError):
            raise HTTPException(
                status_code=400,
                detail=str(error)
            )

        raise HTTPException(
            status_code=500,
            detail="PDF processing failed"
        )

    finally:
        await file.close()


# =========================
# Get Documents
# =========================

@router.get("/documents")
def get_documents(
    db: Session = Depends(get_db),
    user=Depends(get_current_user)
):

    documents = (
        db.query(Document)
        .filter(Document.user_id == user.id)
        .order_by(Document.created_at.desc())
        .all()
    )

    return documents


# =========================
# Open / Download PDF
# =========================

@router.get("/documents/{document_id}/file")
def get_document_file(
    document_id: int,
    db: Session = Depends(get_db),
    user=Depends(get_current_user)
):

    document = (
        db.query(Document)
        .filter(
            Document.id == document_id,
            Document.user_id == user.id
        )
        .first()
    )

    if not document:
        raise HTTPException(
            status_code=404,
            detail="Document not found"
        )

    if not document.file_path or not os.path.isfile(
        document.file_path
    ):
        raise HTTPException(
            status_code=404,
            detail="PDF file not found"
        )

    return FileResponse(
        path=document.file_path,
        media_type="application/pdf",
        filename=document.filename,
        content_disposition_type="inline"
    )


# =========================
# Rename Document
# =========================

@router.put("/documents/{document_id}")
def rename_document(
    document_id: int,
    data: RenameRequest,
    db: Session = Depends(get_db),
    user=Depends(get_current_user)
):

    document = (
        db.query(Document)
        .filter(
            Document.id == document_id,
            Document.user_id == user.id
        )
        .first()
    )

    if not document:
        raise HTTPException(
            status_code=404,
            detail="Document not found"
        )

    new_name = data.filename.strip()

    if not new_name:
        raise HTTPException(
            status_code=400,
            detail="Filename cannot be empty"
        )

    new_name = os.path.basename(
        new_name.replace("\\", "/")
    )

    if not new_name.lower().endswith(".pdf"):
        new_name += ".pdf"

    document.filename = new_name

    db.commit()
    db.refresh(document)

    return {
        "message": "Document renamed successfully",
        "id": document.id,
        "filename": document.filename,
        "file_path": document.file_path
    }


# =========================
# Delete Document
# =========================

@router.delete("/documents/{document_id}")
def delete_document(
    document_id: int,
    db: Session = Depends(get_db),
    user=Depends(get_current_user)
):

    document = (
        db.query(Document)
        .filter(
            Document.id == document_id,
            Document.user_id == user.id
        )
        .first()
    )

    if not document:
        raise HTTPException(
            status_code=404,
            detail="Document not found"
        )

    if document.file_path and os.path.exists(
        document.file_path
    ):
        os.remove(document.file_path)

    delete_document_chunks(
        user.id,
        document.id
    )

    delete_document_faiss_index(
        user.id,
        document.id
    )

    db.delete(document)
    db.commit()

    return {
        "message": "Document deleted successfully",
        "id": document_id
    }