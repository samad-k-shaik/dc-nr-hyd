"""Why this file: it saves files in memory or in Cloud Storage, and decides every file path."""

from datetime import UTC, datetime, timedelta
from urllib.parse import quote

from google.cloud import storage


class FakeStorage:
    """A local stand-in for Cloud Storage, used for free offline development."""
    def __init__(self):
        self.files: dict[tuple[str, str], tuple[bytes, str]] = {}

    def upload(self, bucket: str, path: str, data: bytes, content_type: str) -> None:
        # Store both bytes and content type so downloads behave like real object storage.
        self.files[(bucket, path)] = (data, content_type)

    def download(self, bucket: str, path: str) -> tuple[bytes, str]:
        return self.files[(bucket, path)]

    def list(self, bucket: str, prefix: str = "") -> list[str]:
        return sorted(path for (stored_bucket, path) in self.files if stored_bucket == bucket and path.startswith(prefix))

    def delete(self, bucket: str, path: str) -> None:
        self.files.pop((bucket, path), None)

    def signed_url(self, bucket: str, path: str, minutes: int = 15) -> tuple[str, datetime]:
        # The fake link points back to our API; real storage will later create a signed GCS URL.
        expires_at = datetime.now(UTC) + timedelta(minutes=minutes)
        return f"/api/documents/storage/{quote(bucket)}/{quote(path, safe='')}", expires_at


def original_path(document_id: str, file_name: str) -> str:
    # Centralising this pattern prevents different parts of the app inventing different paths.
    return f"originals/{document_id}/{file_name}"


def split_path(document_id: str, page_number: int) -> str:
    """Return the object path for a one-page PDF split from an uploaded document."""
    return f"splits/{document_id}/page-{page_number:04d}.pdf"


def document_prefixes(document_id: str) -> list[str]:
    """Return every folder that can hold files of this document. Later tasks add theirs here."""
    return [f"originals/{document_id}/", f"splits/{document_id}/"]


class GcsStorage:
    """Google Cloud Storage implementation with the same interface as FakeStorage."""

    def __init__(self, project_id: str | None = None):
        self.client = storage.Client(project=project_id)

    def _blob(self, bucket: str, path: str):
        return self.client.bucket(bucket).blob(path)

    def upload(self, bucket: str, path: str, data: bytes, content_type: str) -> None:
        # The application owns the object path; callers never need to build GCS paths themselves.
        self._blob(bucket, path).upload_from_string(data, content_type=content_type)

    def download(self, bucket: str, path: str) -> tuple[bytes, str]:
        blob = self._blob(bucket, path)
        return blob.download_as_bytes(), blob.content_type or "application/octet-stream"

    def list(self, bucket: str, prefix: str = "") -> list[str]:
        return sorted(blob.name for blob in self.client.list_blobs(bucket, prefix=prefix))

    def delete(self, bucket: str, path: str) -> None:
        self._blob(bucket, path).delete()

    def signed_url(self, bucket: str, path: str, minutes: int = 15) -> tuple[str, datetime]:
        expires_at = datetime.now(UTC) + timedelta(minutes=minutes)
        # Signing uses the configured application credentials; no service-account key is stored.
        url = self._blob(bucket, path).generate_signed_url(expiration=expires_at, version="v4")
        return url, expires_at
