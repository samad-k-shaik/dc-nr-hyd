from functools import lru_cache

from backend.app.config import Settings
from backend.app.services.repository import InMemoryDocumentRepository
from backend.app.services.storage import FakeStorage


@lru_cache
def get_settings() -> Settings:
    return Settings()


@lru_cache
def get_storage() -> FakeStorage:
    return FakeStorage()


@lru_cache
def get_repository() -> InMemoryDocumentRepository:
    return InMemoryDocumentRepository()
