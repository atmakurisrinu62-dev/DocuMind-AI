from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from app.models.database import get_db
from app.models.document import Document
from app.routes.auth import get_current_user

import os

router = APIRouter(
    prefix="/documents",
    tags=["Documents"]
)


# -----------------------------
# Rename Request
# -----------------------------

class RenameDocumentRequest(BaseModel):
    filename: str


# -----------------------------
# GET ALL DOCUMENTS
# -----------------------------

@router.get("/")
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


# -----------------------------
# RENAME DOCUMENT
# -----------------------------

@router.put("/{document_id}")
def rename_document(
    document_id: int,
    request: RenameDocumentRequest,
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

    new_name = request.filename.strip()

    if not new_name:
        raise HTTPException(
            status_code=400,
            detail="Filename cannot be empty"
        )

    # Make sure PDF extension exists
    if not new_name.lower().endswith(".pdf"):
        new_name += ".pdf"

    old_path = document.file_path

    upload_dir = os.path.dirname(old_path)

    new_path = os.path.join(
        upload_dir,
        new_name
    )

    # Prevent overwriting another file
    if os.path.exists(new_path) and new_path != old_path:
        raise HTTPException(
            status_code=400,
            detail="A file with this name already exists"
        )

    # Rename physical file
    if os.path.exists(old_path):
        os.rename(old_path, new_path)

    document.filename = new_name
    document.file_path = new_path

    db.commit()
    db.refresh(document)

    return {
        "message": "Document renamed successfully",
        "document": document
    }


# -----------------------------
# DELETE DOCUMENT
# -----------------------------

@router.delete("/{document_id}")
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

    # Delete physical PDF
    if os.path.exists(document.file_path):
        os.remove(document.file_path)

    # Delete DB record
    db.delete(document)
    db.commit()

    return {
        "message": "Document deleted successfully",
        "document_id": document_id
    }