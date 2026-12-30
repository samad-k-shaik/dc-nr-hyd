"""Why this file: it tests uploads the way a user does.

It sends real requests to the app, with practice storage instead of Google Cloud."""

from pathlib import Path

import pytest
from backend.app.config import Settings
from backend.app.dependencies import get_repository, get_settings, get_storage
from backend.app.main import create_app
from backend.app.models.schemas import SubDocument
from backend.app.services.repository import InMemoryDocumentRepository
from backend.app.services.storage import FakeStorage
from fastapi.testclient import TestClient

PDF = b"%PDF-1.4 made-up test file"


def make_client(mode: str = "fake") -> TestClient:
    settings = Settings(_env_file=None, gcp_mode=mode, max_upload_mb=1)
    storage = FakeStorage()
    repository = InMemoryDocumentRepository()
    app = create_app(settings)
    app.dependency_overrides[get_settings] = lambda: settings
    app.dependency_overrides[get_storage] = lambda: storage
    app.dependency_overrides[get_repository] = lambda: repository
    return TestClient(app)


@pytest.fixture
def client():
    return make_client()


def upload(client, name="bundle.pdf", data=PDF, content_type="application/pdf"):
    return client.post("/api/documents", files={"file": (name, data, content_type)})


def test_good_pdf_gives_201(client):
    response = upload(client)
    assert response.status_code == 201
    assert response.json()["fileName"] == "bundle.pdf"
    assert response.json()["status"] == "uploaded"
    assert [doc["id"] for doc in client.get("/api/documents").json()] == [response.json()["id"]]


def test_too_large_file_gives_413(client):
    assert upload(client, data=b"%PDF" + b"0" * 1024 * 1024).status_code == 413


def test_text_file_renamed_to_pdf_gives_415(client):
    assert upload(client, data=b"just some text").status_code == 415


@pytest.mark.parametrize("name", ["../../x.pdf", "..\\..\\x.pdf"])
def test_file_name_cannot_point_to_another_folder(client, name):
    assert upload(client, name=name).json()["fileName"] == "x.pdf"


def test_unknown_document_gives_404(client):
    assert client.get("/api/documents/missing").status_code == 404
    assert client.get("/api/documents/missing/pdf-url").status_code == 404


def test_link_opens_the_file_as_a_pdf(client):
    # The uploader says it is a web page, but we must still serve it as a PDF.
    document_id = upload(client, content_type="text/html").json()["id"]
    link = client.get(f"/api/documents/{document_id}/pdf-url").json()
    assert link["expiresAt"]
    response = client.get(link["url"])
    assert response.content == PDF
    assert response.headers["content-type"] == "application/pdf"


def test_practice_file_address_is_closed_in_gcp_mode():
    client = make_client("gcp")
    document_id = upload(client).json()["id"]
    link = client.get(f"/api/documents/{document_id}/pdf-url").json()
    assert client.get(link["url"]).status_code == 404


def test_names_inside_sub_documents_are_camel_case():
    data = SubDocument(id="invoice-1").model_dump(by_alias=True)
    assert "classifierConfidence" in data
    assert "classifier_confidence" not in data


def test_sample_is_split_after_the_answer(client):
    sample = Path(__file__).parents[2] / "samples" / "sample-bundle.pdf"
    response = upload(client, data=sample.read_bytes())
    # The answer is written before splitting starts.
    assert response.json()["status"] == "uploaded"
    assert response.json()["pageCount"] is None
    detail = client.get(f"/api/documents/{response.json()['id']}").json()
    assert detail["status"] == "splitting"
    assert detail["pageCount"] == 3


def test_files_lists_where_everything_is_stored(client):
    sample = Path(__file__).parents[2] / "samples" / "sample-bundle.pdf"
    document_id = upload(client, data=sample.read_bytes()).json()["id"]
    upload(client)  # Another document: its files must not be in the answer.
    files = client.get(f"/api/documents/{document_id}/files").json()
    assert files["mode"] == "fake"
    assert files["bucket"] == "your-project-id-doc-ai"
    assert files["paths"] == [
        f"originals/{document_id}/bundle.pdf",
        f"splits/{document_id}/page-0001.pdf",
        f"splits/{document_id}/page-0002.pdf",
        f"splits/{document_id}/page-0003.pdf",
    ]


def test_files_of_unknown_document_gives_404(client):
    assert client.get("/api/documents/missing/files").status_code == 404
