from backend.app.config import Settings
from fastapi import FastAPI


def create_app(settings: Settings | None = None) -> FastAPI:
    app = FastAPI(title="Document Processing Backend")
    app.state.settings = settings or Settings()

    @app.get("/health")
    def health() -> dict[str, str]:
        return {"status": "ok"}

    return app
