"""Why this file: it counts the pages of a PDF and cuts it into single pages."""

from io import BytesIO

from pypdf import PdfReader, PdfWriter


class InvalidPdfError(ValueError):
    """Raised when uploaded bytes cannot be read as a PDF."""


def count_pages(data: bytes) -> int:
    """Return the number of pages in a PDF represented by bytes."""
    try:
        return len(PdfReader(BytesIO(data)).pages)
    except Exception as exc:
        raise InvalidPdfError("The uploaded file is not a readable PDF") from exc


def split_pages(data: bytes) -> list[bytes]:
    """Return one PDF byte string for each page in the input PDF."""
    try:
        reader = PdfReader(BytesIO(data))
        pages: list[bytes] = []
        for page in reader.pages:
            writer = PdfWriter()
            writer.add_page(page)
            output = BytesIO()
            writer.write(output)
            pages.append(output.getvalue())
        return pages
    except Exception as exc:
        raise InvalidPdfError("The uploaded file is not a readable PDF") from exc
