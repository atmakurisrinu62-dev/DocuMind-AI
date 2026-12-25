
from langchain_text_splitters import RecursiveCharacterTextSplitter
from transformers import AutoTokenizer


tokenizer = AutoTokenizer.from_pretrained(
    "sentence-transformers/all-MiniLM-L6-v2"
)

CHUNK_SIZE = 200
CHUNK_OVERLAP = 40


def get_text_splitter():
    return RecursiveCharacterTextSplitter.from_huggingface_tokenizer(
        tokenizer,
        chunk_size=CHUNK_SIZE,
        chunk_overlap=CHUNK_OVERLAP,
        separators=["\n\n", "\n", ". ", " ", ""]
    )


# New: Generate chunks incrementally
def iter_chunks(pages):
    splitter = get_text_splitter()

    for page in pages:
        page_text = page.get("text", "").strip()

        if not page_text:
            continue

        texts = splitter.split_text(page_text)

        for text in texts:
            if text.strip():
                yield {
                    "page": page["page"],
                    "text": text
                }


# Existing function: backward compatibility
def split_pages(pages):
    return list(iter_chunks(pages))
