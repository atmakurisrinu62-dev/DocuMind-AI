
import faiss
import numpy as np
import os


VECTORSTORE_DIR = "vectorstore"


# Existing function - backward compatibility
def create_faiss_index(embeddings):

    if len(embeddings) == 0:
        raise ValueError("Cannot create FAISS index with empty embeddings")

    dimension = len(embeddings[0])

    index = faiss.IndexFlatL2(dimension)

    vectors = np.array(embeddings).astype("float32")

    index.add(vectors)

    os.makedirs(VECTORSTORE_DIR, exist_ok=True)

    faiss.write_index(
        index,
        os.path.join(VECTORSTORE_DIR, "faiss_index.bin")
    )

    return index


# Get document-specific FAISS path
def get_document_index_path(user_id, document_id):

    user_id = int(user_id)
    document_id = int(document_id)

    return os.path.join(
        VECTORSTORE_DIR,
        "users",
        f"user_{user_id}",
        f"document_{document_id}.faiss"
    )


# Create and save document-specific FAISS index
def create_document_faiss_index(user_id, document_id, embeddings):

    if len(embeddings) == 0:
        raise ValueError("Cannot create FAISS index with empty embeddings")

    dimension = len(embeddings[0])

    index = faiss.IndexFlatL2(dimension)

    vectors = np.asarray(
        embeddings,
        dtype="float32"
    )

    index.add(vectors)

    file_path = get_document_index_path(
        user_id,
        document_id
    )

    os.makedirs(os.path.dirname(file_path), exist_ok=True)

    temp_path = file_path + ".tmp"

    try:
        faiss.write_index(index, temp_path)
        os.replace(temp_path, file_path)
    finally:
        if os.path.exists(temp_path):
            os.remove(temp_path)

    return index


# Load document-specific FAISS index
def load_document_faiss_index(user_id, document_id):

    file_path = get_document_index_path(
        user_id,
        document_id
    )

    if not os.path.exists(file_path):
        raise FileNotFoundError("Document FAISS index not found")

    return faiss.read_index(file_path)


# Delete document-specific FAISS index
def delete_document_faiss_index(user_id, document_id):

    file_path = get_document_index_path(
        user_id,
        document_id
    )

    if os.path.exists(file_path):
        os.remove(file_path)
