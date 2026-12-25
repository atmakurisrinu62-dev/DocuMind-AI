
import faiss
import numpy as np
import os


VECTORSTORE_DIR = "vectorstore"


# Existing function - backward compatibility
def create_faiss_index(embeddings):

    if len(embeddings) == 0:
        raise ValueError("Cannot create FAISS index with empty embeddings")

    vectors = np.asarray(embeddings, dtype="float32")

    if vectors.ndim != 2:
        raise ValueError("Embeddings must be a 2D array")

    dimension = vectors.shape[1]

    index = faiss.IndexFlatL2(dimension)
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


# Step 1: Create an empty document-specific index
def create_empty_document_faiss_index(dimension=384):

    if dimension <= 0:
        raise ValueError("Embedding dimension must be positive")

    return faiss.IndexFlatL2(dimension)


# Step 2: Add one embedding batch to an existing index
def add_embeddings_to_index(index, embeddings):

    vectors = np.asarray(
        embeddings,
        dtype="float32"
    )

    if vectors.size == 0:
        return index

    if vectors.ndim != 2:
        raise ValueError("Embeddings must be a 2D array")

    if vectors.shape[1] != index.d:
        raise ValueError("Embedding dimension mismatch")

    if not np.isfinite(vectors).all():
        raise ValueError("Embeddings contain invalid values")

    index.add(vectors)

    return index


# Step 3: Save the completed document index safely
def save_document_faiss_index(user_id, document_id, index):

    if index.ntotal == 0:
        raise ValueError("Cannot save an empty FAISS index")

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


# Existing function - backward compatibility
def create_document_faiss_index(user_id, document_id, embeddings):

    if len(embeddings) == 0:
        raise ValueError("Cannot create FAISS index with empty embeddings")

    vectors = np.asarray(
        embeddings,
        dtype="float32"
    )

    if vectors.ndim != 2:
        raise ValueError("Embeddings must be a 2D array")

    index = create_empty_document_faiss_index(
        dimension=vectors.shape[1]
    )

    add_embeddings_to_index(index, vectors)

    save_document_faiss_index(
        user_id,
        document_id,
        index
    )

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
