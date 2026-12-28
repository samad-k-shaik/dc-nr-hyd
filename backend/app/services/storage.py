from datetime import UTC, datetime, timedelta
from urllib.parse import quote


class FakeStorage:
    def __init__(self):
        self.files: dict[tuple[str, str], tuple[bytes, str]] = {}

    def upload(self, bucket: str, path: str, data: bytes, content_type: str) -> None:
        self.files[(bucket, path)] = (data, content_type)

    def download(self, bucket: str, path: str) -> tuple[bytes, str]:
        return self.files[(bucket, path)]

    def list(self, bucket: str, prefix: str = "") -> list[str]:
        return sorted(path for (stored_bucket, path) in self.files if stored_bucket == bucket and path.startswith(prefix))

    def delete(self, bucket: str, path: str) -> None:
        self.files.pop((bucket, path), None)

    def signed_url(self, bucket: str, path: str, minutes: int = 15) -> tuple[str, datetime]:
        expires_at = datetime.now(UTC) + timedelta(minutes=minutes)
        return f"/api/documents/storage/{quote(bucket)}/{quote(path, safe='')}", expires_at


def original_path(document_id: str, file_name: str) -> str:
    return f"originals/{document_id}/{file_name}"
