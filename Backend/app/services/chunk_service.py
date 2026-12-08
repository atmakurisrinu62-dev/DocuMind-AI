
from langchain_text_splitters import RecursiveCharacterTextSplitter
from transformers import AutoTokenizer


tokenizer = AutoTokenizer.from_pretrained(
    "sentence-transformers/all-MiniLM-L6-v2"
)


def split_pages(pages):

    splitter = RecursiveCharacterTextSplitter.from_huggingface_tokenizer(
        tokenizer,
        chunk_size=200,
        chunk_overlap=40,
        separators=["\n\n", "\n", ". ", " ", ""]
    )

    chunks = []

    for page in pages:

        texts = splitter.split_text(page["text"])

        for txt in texts:

            chunks.append({
                "page": page["page"],
                "text": txt
            })

    return chunks
