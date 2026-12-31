from concurrent.futures import ThreadPoolExecutor

import pytest
from backend.app.api.documents import get_document, list_documents, safe_file_name
from backend.app.models.schemas import DocumentStatus
from backend.app.services.repository import InMemoryDocumentRepository
from fastapi import HTTPException


def test_file_name_is_safe():
    assert safe_file_name("../../secret.pdf") == "secret.pdf"


def test_detail_unknown_id_is_404():
    with pytest.raises(HTTPException) as error:
        get_document("missing", InMemoryDocumentRepository())
    assert error.value.status_code == 404


def test_list_can_filter_status():
    assert list_documents(DocumentStatus.UPLOADED, InMemoryDocumentRepository()) == []


def test_repository_generates_sequential_nine_digit_ids():
    repository = InMemoryDocumentRepository()

    assert [repository.next_document_id() for _ in range(3)] == [
        "doc-000000001",
        "doc-000000002",
        "doc-000000003",
    ]


def test_repository_ids_are_unique_for_close_together_requests():
    repository = InMemoryDocumentRepository()

    with ThreadPoolExecutor(max_workers=5) as executor:
        ids = list(executor.map(lambda _: repository.next_document_id(), range(5)))

    assert sorted(ids) == [
        "doc-000000001",
        "doc-000000002",
        "doc-000000003",
        "doc-000000004",
        "doc-000000005",
    ]
