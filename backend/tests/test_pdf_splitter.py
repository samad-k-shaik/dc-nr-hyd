"""Why this file: it checks counting and splitting, also with a broken PDF."""

from io import BytesIO

import pytest
from backend.app.services.pdf_splitter import InvalidPdfError, count_pages, split_pages
from pypdf import PdfWriter


def make_pdf(page_count: int) -> bytes:
    writer = PdfWriter()
    for _ in range(page_count):
        writer.add_blank_page(width=595, height=842)
    output = BytesIO()
    writer.write(output)
    return output.getvalue()


def test_count_pages_returns_number_of_pages():
    assert count_pages(make_pdf(3)) == 3


def test_count_pages_rejects_broken_pdf():
    with pytest.raises(InvalidPdfError):
        count_pages(b"not a PDF")


def test_split_pages_returns_one_page_pdf_per_input_page():
    pages = split_pages(make_pdf(3))

    assert len(pages) == 3
    assert [count_pages(page) for page in pages] == [1, 1, 1]
