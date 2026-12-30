"""Why this file: it creates the app and connects the web addresses to it. The server starts here."""

from backend.app.api.documents import router as documents_router
from backend.app.config import Settings
from fastapi import FastAPI


def create_app(settings: Settings | None = None) -> FastAPI:
    # Keeping app creation in a function makes the API easy to test with custom settings.
    app = FastAPI(title="DocSure API")
    app.state.settings = settings or Settings()
    app.include_router(documents_router)

    @app.get("/health")
    def health() -> dict[str, str]:
        # Monitoring tools use this small endpoint to check that the service is alive.
        return {"status": "ok"}

    return app
