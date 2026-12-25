
import fitz
import re


DEFAULT_PAGE_BATCH_SIZE = 50
MAX_PDF_PAGES = 10000


def extract_pages(file_path, batch_size=DEFAULT_PAGE_BATCH_SIZE):
    """
    Extract PDF text incrementally, page by page.

    Yields:
        {
            "page": int,
            "text": str
        }
    """

    if batch_size <= 0:
        raise ValueError("Batch size must be greater than zero")

    try:
        with fitz.open(file_path) as doc:

            if doc.is_encrypted:
                raise ValueError(
                    "Encrypted PDFs are not supported"
                )

            total_pages = len(doc)

            if total_pages == 0:
                raise ValueError("PDF contains no pages")

            if total_pages > MAX_PDF_PAGES:
                raise ValueError(
                    f"PDF exceeds the maximum of {MAX_PDF_PAGES} pages"
                )

            for start in range(0, total_pages, batch_size):

                end = min(
                    start + batch_size,
                    total_pages
                )

                for page_index in range(start, end):

                    page = doc.load_page(page_index)

                    text = page.get_text("text")

                    text = re.sub(r"\n{2,}", "\n", text)
                    text = re.sub(r"[ ]{2,}", " ", text)
                    text = text.strip()

                    yield {
                        "page": page_index + 1,
                        "text": text
                    }

    except fitz.FileDataError as error:
        raise ValueError("Invalid or corrupted PDF file") from error
