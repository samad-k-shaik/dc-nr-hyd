"""Why this file: it checks single functions behind the web addresses."""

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
