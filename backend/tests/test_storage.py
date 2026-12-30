"""Why this file: it checks saving, reading and deleting files in practice storage."""

from backend.app.services.storage import FakeStorage, original_path


def test_fake_storage_upload_download_and_delete():
    storage = FakeStorage()
    storage.upload("main", "x.pdf", b"data", "application/pdf")
    assert storage.download("main", "x.pdf") == (b"data", "application/pdf")
    assert storage.list("main", "") == ["x.pdf"]
    storage.delete("main", "x.pdf")
    assert storage.list("main", "") == []


def test_original_path_is_consistent():
    assert original_path("doc-123", "bundle.pdf") == "originals/doc-123/bundle.pdf"
