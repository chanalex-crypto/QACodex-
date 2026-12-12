import logging
import os
import secrets
import sqlite3
from datetime import UTC, datetime
from typing import Literal
from uuid import UUID, uuid4

from fastapi import FastAPI, HTTPException, Query, Request
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles

from .domain import Snapshot, Story, scaffold
from .exports import download
from .generator import ProviderError, local, remote
from .storage import Repository

log = logging.getLogger("uvicorn.error")


def create_app(path=None, generate=None):
    app = FastAPI(title="AI Test Case Generator & Playwright Scaffold")
    repo = Repository(path or os.getenv("DATABASE_PATH", "cases.db"))
    demo = os.getenv("PUBLIC_DEMO") == "1"
    generate = (
        local
        if demo
        else generate or (remote if os.getenv("OPENAI_API_KEY") else local)
    )
    source = "Local templates" if generate is local else "AI"

    @app.exception_handler(sqlite3.Error)
    async def unavailable(request, exc):
        log.error("Storage unavailable: %s", type(exc).__name__)
        return JSONResponse({"detail": "Storage unavailable"}, 503)

    @app.get("/api/health")
    def health():
        with repo.connect() as db:
            db.execute("SELECT id FROM generations LIMIT 1")
        return {"status": "ok", "source": source}

    @app.middleware("http")
    async def scope(request: Request, call_next):
        token = request.cookies.get("__Host-casecraft") if demo else None
        request.state.owner = (token or secrets.token_urlsafe(32)) if demo else ""
        response = await call_next(request)
        if demo and request.url.path.startswith("/api/"):
            response.headers["Cache-Control"] = "no-store"
            if not token:
                response.set_cookie(
                    "__Host-casecraft",
                    request.state.owner,
                    secure=True,
                    httponly=True,
                    samesite="strict",
                )
        return response

    @app.post("/api/generations", status_code=201)
    def create(data: Story, request: Request) -> Snapshot:
        try:
            plan = generate(data)
        except ProviderError:
            log.warning("Generation failed provider validation or request")
            raise HTTPException(
                502, "AI provider unavailable or invalid response"
            ) from None
        item = Snapshot(
            **data.model_dump(),
            cases=plan.cases,
            script=scaffold(plan),
            source=source,
            id=str(uuid4()),
            created=datetime.now(UTC).isoformat(),
        )
        repo.save(item, request.state.owner)
        log.info("Saved %s with %d cases", item.id, len(item.cases))
        return item

    @app.get("/api/generations")
    def history(request: Request, offset: int = Query(0, ge=0, le=100000000)):
        return repo.recent(request.state.owner, offset)

    @app.get("/api/generations/{key}")
    def read(key: UUID, request: Request) -> Snapshot:
        item = repo.get(str(key), request.state.owner)
        if not item:
            raise HTTPException(404, "Generation not found")
        return item

    @app.get("/api/generations/{key}/export/{fmt}")
    def export(
        key: UUID, fmt: Literal["csv", "xlsx", "md", "spec.ts"], request: Request
    ):
        return download(read(key, request), fmt)

    if dist := os.getenv("STATIC_DIR"):
        app.mount("/", StaticFiles(directory=dist, html=True))
    return app
