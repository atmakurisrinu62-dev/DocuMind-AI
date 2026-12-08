
import re
import numpy as np

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from rank_bm25 import BM25Okapi

from app.models.database import get_db
from app.models.document import Document
from app.routes.auth import get_current_user

from app.utils.storage import load_document_chunks
from app.services.embedding_service import create_query_embedding
from app.services.vector_service import load_document_faiss_index
from app.services.llm_service import generate_answer


router = APIRouter()


class QuestionRequest(BaseModel):
    question: str


# ==========================================
# 1. TEXT TOKENIZATION FOR BM25
# ==========================================

def tokenize_text(text):
    return re.findall(r"\b\w+\b", text.casefold())


# ==========================================
# 2. DUPLICATE CHUNK REMOVAL
# ==========================================

def normalize_chunk_text(text):
    return " ".join(text.casefold().split())


def remove_duplicate_chunks(results):

    unique_chunks = []
    seen_chunks = {}

    for item in results:

        text = item.get("text", "").strip()

        if not text:
            continue

        key = normalize_chunk_text(text)

        source = {
            "document_id": item["document_id"],
            "filename": item["filename"],
            "page": item.get("page", "Unknown"),
            "distance": item.get("distance"),
            "bm25_score": item.get("bm25_score", 0)
        }

        if key in seen_chunks:

            existing = unique_chunks[seen_chunks[key]]

            source_exists = any(
                s["document_id"] == source["document_id"]
                and s["page"] == source["page"]
                for s in existing["source_refs"]
            )

            if not source_exists:
                existing["source_refs"].append(source)

        else:

            new_item = dict(item)
            new_item["source_refs"] = [source]

            seen_chunks[key] = len(unique_chunks)
            unique_chunks.append(new_item)

    return unique_chunks


# ==========================================
# 3. ASK QUESTION
# ==========================================

@router.post("/ask")
def ask_question(
    data: QuestionRequest,
    db: Session = Depends(get_db),
    user=Depends(get_current_user)
):

    question = data.question.strip()

    if not question:
        raise HTTPException(
            status_code=400,
            detail="Question cannot be empty"
        )

    # ==========================================
    # 4. GET ALL USER DOCUMENTS
    # ==========================================

    documents = (
        db.query(Document)
        .filter(Document.user_id == user.id)
        .order_by(Document.created_at.desc())
        .all()
    )

    if not documents:
        raise HTTPException(
            status_code=404,
            detail="No documents uploaded yet"
        )

    # ==========================================
    # 5. LOAD ALL DOCUMENT CHUNKS
    # ==========================================

    all_chunk_records = []
    tokenized_corpus = []

    for document in documents:

        try:

            chunks = load_document_chunks(
                user.id,
                document.id
            )

        except FileNotFoundError:

            print(
                f"Chunks missing: {document.filename}"
            )
            continue

        for chunk_index, chunk in enumerate(chunks):

            text = chunk.get("text", "").strip()

            if not text:
                continue

            tokens = tokenize_text(text)

            if not tokens:
                continue

            all_chunk_records.append({
                "chunk_index": chunk_index,
                "document_id": document.id,
                "filename": document.filename,
                "page": chunk.get("page", "Unknown"),
                "text": text
            })

            tokenized_corpus.append(tokens)

    if not all_chunk_records:

        raise HTTPException(
            status_code=404,
            detail="No document chunks found"
        )

    # ==========================================
    # 6. BM25 KEYWORD SEARCH
    # ==========================================

    bm25 = BM25Okapi(tokenized_corpus)

    query_tokens = tokenize_text(question)

    bm25_scores = bm25.get_scores(query_tokens)

    bm25_hits = []

    for index, score in enumerate(bm25_scores):

        if score > 0:

            bm25_hits.append(
                (float(score), index)
            )

    bm25_hits.sort(
        key=lambda item: item[0],
        reverse=True
    )

    # Select top 20 BM25 results
    bm25_hits = bm25_hits[:20]

    # ==========================================
    # 7. FAISS SEMANTIC SEARCH
    # ==========================================

    query_embedding = create_query_embedding(question)

    query_vector = np.asarray(
        [query_embedding],
        dtype="float32"
    )

    faiss_hits = []

    for document in documents:

        try:

            index = load_document_faiss_index(
                user.id,
                document.id
            )

            chunks = load_document_chunks(
                user.id,
                document.id
            )

        except FileNotFoundError:

            print(
                f"Index or chunks missing: {document.filename}"
            )
            continue

        if index.ntotal == 0 or not chunks:
            continue

        search_k = min(10, index.ntotal)

        distances, indices = index.search(
            query_vector,
            search_k
        )

        for distance, chunk_index in zip(
            distances[0],
            indices[0]
        ):

            if chunk_index == -1:
                continue

            if chunk_index >= len(chunks):
                continue

            key = (document.id, int(chunk_index))

            faiss_hits.append(
                (float(distance), key)
            )

    # Globally rank FAISS results
    faiss_hits.sort(
        key=lambda item: item[0]
    )

    # ==========================================
    # 8. COMBINE USING RECIPROCAL RANK FUSION
    # ==========================================

    # RRF balances rankings from two search methods.
    # It avoids directly comparing BM25 and FAISS scores.

    RRF_K = 60

    candidates = {}

    def get_candidate(key):

        if key not in candidates:

            record = next(
                (
                    item for item in all_chunk_records
                    if (
                        item["document_id"],
                        item["chunk_index"]
                    ) == key
                ),
                None
            )

            if record is None:
                return None

            candidates[key] = {
                **record,
                "distance": None,
                "bm25_score": 0.0,
                "hybrid_score": 0.0
            }

        return candidates[key]

    # Add FAISS ranking scores
    for rank, (distance, key) in enumerate(
        faiss_hits,
        start=1
    ):

        item = get_candidate(key)

        if item is None:
            continue

        item["distance"] = distance

        item["hybrid_score"] += (
            1.0 / (RRF_K + rank)
        )

    # Add BM25 ranking scores
    for rank, (score, corpus_index) in enumerate(
        bm25_hits,
        start=1
    ):

        record = all_chunk_records[corpus_index]

        key = (
            record["document_id"],
            record["chunk_index"]
        )

        item = get_candidate(key)

        if item is None:
            continue

        item["bm25_score"] = score

        item["hybrid_score"] += (
            1.0 / (RRF_K + rank)
        )

    # Sort by combined ranking
    all_results = sorted(
        candidates.values(),
        key=lambda item: item["hybrid_score"],
        reverse=True
    )

    if not all_results:

        raise HTTPException(
            status_code=404,
            detail="No indexed documents found."
        )

    # ==========================================
    # 9. REMOVE EXACT DUPLICATES
    # ==========================================

    unique_results = remove_duplicate_chunks(
        all_results
    )

    results = unique_results[:10]

    # ==========================================
    # 10. RETRIEVAL DEBUG
    # ==========================================

    print("\n--- HYBRID SEARCH DEBUG ---")

    print("Total document chunks:", len(all_chunk_records))
    print("FAISS results:", len(faiss_hits))
    print("BM25 results:", len(bm25_hits))
    print("Combined candidates:", len(all_results))
    print("Unique chunks:", len(unique_results))
    print("Chunks sent to LLM:", len(results))

    for i, item in enumerate(results, 1):

        print(f"\nCHUNK {i}")

        print("File:", item["filename"])
        print("Page:", item["page"])
        print("FAISS distance:", item["distance"])
        print("BM25 score:", item["bm25_score"])
        print("Hybrid score:", item["hybrid_score"])
        print("Text:", item["text"])

    print("---------------------------\n")

    # ==========================================
    # 11. BUILD LLM CONTEXT
    # ==========================================

    context_parts = []

    for chunk in results:

        source_details = "; ".join(
            f"{source['filename']} "
            f"(Page {source['page']})"
            for source in chunk["source_refs"]
        )

        context_parts.append(
            f"Sources: {source_details}\n"
            f"Content: {chunk['text']}"
        )

    context = "\n\n".join(context_parts)

    # ==========================================
    # 12. GENERATE ANSWER
    # ==========================================

    answer = generate_answer(
        question,
        context
    )

    # ==========================================
    # 13. BUILD FRONTEND SOURCES
    # ==========================================

    sources = []

    for chunk in results:

        for source in chunk["source_refs"]:

            sources.append({
                "document_id": source["document_id"],
                "filename": source["filename"],
                "page": source["page"],
                "text": chunk["text"],
                "distance": source["distance"]
            })

    # ==========================================
    # 14. RETURN RESPONSE
    # ==========================================

    return {
        "question": question,
        "answer": answer,
        "sources": sources
    }
