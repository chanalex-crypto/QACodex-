# AI Test Case Generator & Playwright Scaffold

## System and folder map

Browser → React workspace → FastAPI → generation service → OpenAI-compatible chat provider or local templates
                                         ↓
                                    SQLite repository

- frontend/src holds the workspace, reusable controls and HTTP client. frontend/e2e exercises the deployed UI.
- backend/app holds domain models, generator adapters, repository, export presenters and HTTP composition root. backend/tests covers contracts and failure paths.
- docs holds design, API reference, user guide and challenge evidence.
- .github holds issue and PR forms and reusable checks. Root Dockerfile builds one same-origin service.

## Storage design

SQLite generations(id TEXT PRIMARY KEY, created TEXT NOT NULL, payload TEXT NOT NULL, owner TEXT NOT NULL DEFAULT ''). Startup adds owner to older tables. The empty owner preserves shared workspace access to legacy records. Public demo queries filter on a random browser session token, with an index on owner and descending creation time. UUID4 IDs, UTC ISO timestamps indexed descending, validated JSON snapshots containing inputs, source, cases and scaffold. Insert once after successful generation. Each request opens a short connection. Never hold a transaction during model inference. Use a persistent local volume with one service instance.

## HTTP design

POST /api/generations accepts story and criteria, returns 201 snapshot.
GET /api/generations lists recent summaries. GET /api/generations/{id} restores a snapshot. GET /api/generations/{id}/export/{format} streams a file as an attachment. GET /api/health checks storage. See [contracts](api-documentation.md).

## Roadmap

1. Validate input and five case families, implement generation and durable history.
2. Produce safe TypeScript and spreadsheet/text downloads.
3. Build responsive input, preview, filtering and history flows.
4. Exercise offline and simulated provider paths, measure coverage and run browser journeys.
5. Review trust boundaries, package the service, configure CI and record release evidence.
