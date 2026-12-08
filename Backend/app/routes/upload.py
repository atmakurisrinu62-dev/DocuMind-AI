
from fastapi import APIRouter, UploadFile, File, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
import os
import uuid

from app.models.database import get_db
from app.models.document import Document
from app.routes.auth import get_current_user
from fastapi.responses import FileResponse

from app.services.pdf_service import extract_pages
from app.services.chunk_service import split_pages
from app.services.embedding_service import create_embeddings
from app.services.vector_service import (
    create_document_faiss_index,
    delete_document_faiss_index,
)
from app.utils.storage import (
    save_document_chunks,
    delete_document_chunks,
)


router = APIRouter()

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

MAX_FILE_SIZE = 20 * 1024 * 1024  # 20 MB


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

    file_content = await file.read(MAX_FILE_SIZE + 1)

    if len(file_content) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="PDF size exceeds 20 MB"
        )

    if not file_content.startswith(b"%PDF-"):
        raise HTTPException(
            status_code=400,
            detail="Invalid PDF file"
        )

    # Generate unique physical filename
    unique_filename = f"{uuid.uuid4().hex}.pdf"
    file_path = os.path.join(UPLOAD_DIR, unique_filename)

    document = None

    try:
        # 1. Create database record
        document = Document(
            filename=original_filename,
            file_path=file_path,
            user_id=user.id
        )

        db.add(document)
        db.commit()
        db.refresh(document)

        # 2. Save PDF
        with open(file_path, "wb") as pdf:
            pdf.write(file_content)

        # 3. Extract PDF text
        pages = extract_pages(file_path)

        # 4. Create chunks
        chunks = split_pages(pages)

        if not chunks:
            raise ValueError("No readable text found in this PDF")

        # 5. Generate embeddings
        embeddings = create_embeddings(
            [chunk["text"] for chunk in chunks]
        )

        if len(embeddings) != len(chunks):
            raise ValueError("Embedding generation failed")

        # 6. Save document-specific chunks
        save_document_chunks(
            user.id,
            document.id,
            chunks
        )

        # 7. Create document-specific FAISS index
        index = create_document_faiss_index(
            user.id,
            document.id,
            embeddings
        )

        return {
            "id": document.id,
            "filename": document.filename,
            "file_path": document.file_path,
            "characters": sum(
                len(page["text"]) for page in pages
            ),
            "total_chunks": len(chunks),
            "embedding_dimension": len(embeddings[0]),
            "vectors_stored": index.ntotal
        }

    except Exception as error:

        # Cleanup if processing fails
        if document is not None:
            try:
                delete_document_chunks(user.id, document.id)
                delete_document_faiss_index(user.id, document.id)

                if os.path.exists(file_path):
                    os.remove(file_path)

                db.delete(document)
                db.commit()

            except Exception:
                db.rollback()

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

    if not document.file_path or not os.path.isfile(document.file_path):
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

    # Keep filename safe
    new_name = os.path.basename(
        new_name.replace("\\", "/")
    )

    if not new_name.lower().endswith(".pdf"):
        new_name += ".pdf"

    # Only update display filename.
    # Physical UUID filename remains unchanged.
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

    # Delete PDF
    if document.file_path and os.path.exists(document.file_path):
        os.remove(document.file_path)

    # Delete document-specific chunks
    delete_document_chunks(user.id, document.id)

    # Delete document-specific FAISS index
    delete_document_faiss_index(user.id, document.id)

    db.delete(document)
    db.commit()

    return {
        "message": "Document deleted successfully",
        "id": document_id
    }
