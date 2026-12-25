
import json
import os

DATA_DIR = "data"
CHUNKS_FILE = os.path.join(DATA_DIR, "chunks.json")

os.makedirs(DATA_DIR, exist_ok=True)


# Existing global storage - backward compatibility
def save_chunks(chunks):
    with open(CHUNKS_FILE, "w", encoding="utf-8") as f:
        json.dump(chunks, f, ensure_ascii=False, indent=4)


def load_chunks():
    with open(CHUNKS_FILE, "r", encoding="utf-8") as f:
        return json.load(f)


# User-specific document storage
def get_document_chunks_path(user_id, document_id):
    user_id = int(user_id)
    document_id = int(document_id)

    return os.path.join(
        DATA_DIR,
        "users",
        f"user_{user_id}",
        f"document_{document_id}_chunks.json"
    )


# Stream chunks into a JSON array without building another list
def save_document_chunks(user_id, document_id, chunks):

    file_path = get_document_chunks_path(user_id, document_id)

    os.makedirs(os.path.dirname(file_path), exist_ok=True)

    temp_path = file_path + ".tmp"

    try:
        with open(temp_path, "w", encoding="utf-8") as f:

            f.write("[")
            first_chunk = True

            for chunk in chunks:

                if not first_chunk:
                    f.write(",")

                json.dump(
                    chunk,
                    f,
                    ensure_ascii=False
                )

                first_chunk = False

            f.write("]")

        os.replace(temp_path, file_path)

    finally:
        if os.path.exists(temp_path):
            os.remove(temp_path)


def load_document_chunks(user_id, document_id):

    file_path = get_document_chunks_path(user_id, document_id)

    with open(file_path, "r", encoding="utf-8") as f:
        return json.load(f)


def delete_document_chunks(user_id, document_id):

    file_path = get_document_chunks_path(user_id, document_id)

    if os.path.exists(file_path):
        os.remove(file_path)
