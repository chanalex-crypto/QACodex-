# QACodex | AI Test Case Generator & Playwright Scaffold

[Live demo](https://qacodex.onrender.com/) · [Codex evidence pack](docs/codex-evidence-pack.md) · [Verified CI run](https://github.com/chanalex-crypto/QACodex-/actions/runs/48989692511)

QA engineers often copy the same acceptance criteria into a test plan, a regression checklist and an automation file. QACodex gives each case a stable number within the plan so reviewers can trace it across exports and Playwright placeholders.

**Try it** — Select **Try example**, then **Generate test cases**. The three login requirements produce 15 cases. Filter by Smoke to see three, then open Playwright to inspect the full scaffold. The public demo uses local templates. AI generation requires a privately configured provider.

[Deploy the free demo to Render](https://render.com/deploy?repo=https://github.com/chanalex-crypto/QACodex-)

The Render blueprint sets PUBLIC_DEMO=1. This forces local templates and scopes history to a secure HTTPS browser session cookie. Use synthetic data only. Free hosting loses SQLite history on restart, redeployment or sleep. Keep the default local configuration private. The shared workspace guidance below applies when demo mode is off.

QACodex is a React and FastAPI workspace for QA engineers, SDETs and test leads. Generate test plans, inspect suite assignments, export review files and start Playwright automation from saved requirements.

## Quick start

With Docker Compose, run `docker compose up --build -d` and open [QACodex](http://127.0.0.1:8000). Use `docker compose down` to stop. The history volume persists. To enable AI, copy .env.example to .env, supply a server-side key and model, and recreate the service. The default uses deterministic local templates.

### Local development

Use Python 3.12 and Node 22.19+. From the project root in PowerShell run

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r backend/dev.txt -c backend/constraints.txt
npm ci --prefix frontend
npm run build --prefix frontend
$env:STATIC_DIR = "frontend/dist"
python -m uvicorn app.main:create_app --factory --app-dir backend
```

Open the same address as above. For hot reload use a second terminal with `npm run dev --prefix frontend` and open the displayed Vite URL. Vite forwards /api to port 8000. On Unix activate with `source .venv/bin/activate` and use `export STATIC_DIR=frontend/dist`. Direct Uvicorn runs read process environment variables. Compose reads .env.

## Checks

With the virtual environment active, from the repository root run

```sh
ruff check backend
ruff format --check backend
cd backend
python -m pytest --cov=app --cov-fail-under=81
cd ../frontend
npm run lint
npx prettier --check src e2e *.ts *.js index.html
npm test
npm run build
npx playwright install chromium --only-shell
npm run e2e
```

## Operating scope

Deploy as one trusted workspace. Anyone who can reach this service can read all history and spend configured model credits. Keep the default loopback binding. Before shared deployment, put the service behind authentication, TLS, request size and rate limits. Separate deployments and storage for isolated teams. Protect the SQLite file, schedule encrypted backups and test restores. Stop writes before copying the database. Keep the previous image and a matching database backup for rollback.

Use DATABASE_PATH to change the default cases.db file. STATIC_DIR enables static delivery. Configure OPENAI_BASE_URL including the API version, OPENAI_MODEL and OPENAI_API_KEY only on the server. Use trusted HTTPS endpoints. Provider mode sends requirements to that endpoint. No user credentials belong in stories. Check /api/health for storage readiness and selected mode. It does not check provider connectivity.

## Guides

[Architecture and roadmap](docs/architecture.md) · [Decisions](docs/design-decisions.md) · [HTTP contracts](docs/api-documentation.md) · [User guide](docs/user-guide.md) · [Challenge evidence](docs/codex-evidence-pack.md) · [Contributor roles](AGENTS.md)
