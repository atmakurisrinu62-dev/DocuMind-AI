
from sentence_transformers import SentenceTransformer
import numpy as np


model = SentenceTransformer("all-MiniLM-L6-v2")

EMBEDDING_BATCH_SIZE = 32


# Existing function - backward compatibility
def create_embeddings(texts):

    if not texts:
        return []

    embeddings = model.encode(
        texts,
        batch_size=EMBEDDING_BATCH_SIZE,
        show_progress_bar=False,
        convert_to_numpy=True
    )

    return embeddings.tolist()


# New function - incremental embedding generation
def iter_embedding_batches(texts, batch_size=EMBEDDING_BATCH_SIZE):

    if batch_size <= 0:
        raise ValueError("Batch size must be greater than zero")

    batch = []

    for text in texts:

        batch.append(text)

        if len(batch) == batch_size:

            embeddings = model.encode(
                batch,
                batch_size=EMBEDDING_BATCH_SIZE,
                show_progress_bar=False,
                convert_to_numpy=True
            )

            yield np.asarray(embeddings, dtype="float32")

            batch.clear()

    # Process remaining texts
    if batch:

        embeddings = model.encode(
            batch,
            batch_size=EMBEDDING_BATCH_SIZE,
            show_progress_bar=False,
            convert_to_numpy=True
        )

        yield np.asarray(embeddings, dtype="float32")


# Query embedding
def create_query_embedding(query):

    return model.encode(
        query,
        convert_to_numpy=True
    ).tolist()
