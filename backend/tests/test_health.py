"""Why this file: it checks that the app starts, in practice mode, with safe settings."""

from backend.app.config import Settings
from backend.app.main import create_app


def test_default_settings_use_fake_mode(monkeypatch):
    monkeypatch.delenv("GCP_MODE", raising=False)
    # _env_file=None means: don't read anyone's own backend/.env file.
    assert Settings(_env_file=None).gcp_mode == "fake"


def test_health_endpoint():
    app = create_app()
    health_route = next(route for route in app.routes if getattr(route, "path", None) == "/health")
    assert health_route.endpoint() == {"status": "ok"}
