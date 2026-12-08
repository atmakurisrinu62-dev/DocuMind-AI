
import fitz
import re


def extract_pages(file_path):

    pages = []

    with fitz.open(file_path) as doc:

        if doc.is_encrypted:
            raise ValueError("Encrypted PDFs are not supported")

        for page_num, page in enumerate(doc):

            text = page.get_text("text")

            # Remove excessive newlines
            text = re.sub(r"\n{2,}", "\n", text)

            # Remove excessive spaces
            text = re.sub(r"[ ]{2,}", " ", text)

            text = text.strip()

            pages.append({
                "page": page_num + 1,
                "text": text
            })

    return pages
