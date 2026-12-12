# Casecraft contributor guide

Casecraft turns user stories and acceptance criteria into test cases, saved history, downloadable reports and a Playwright scaffold. These eight roles describe the work involved in a change. One contributor can cover several roles. Use the sections relevant to the change and carry their findings into the pull request.

## Working agreements

- Start with the [README](README.md) for setup and checks. Use Python 3.12 and Node.js 22.19+.
- Coordinate domain and [HTTP contract](docs/api-documentation.md) changes before updating clients. Check how older SQLite snapshots will load and export.
- Treat stories, criteria and provider responses as untrusted data. Keep them out of executable code. Use synthetic examples and isolated databases for testing.
- Keep provider credentials on the server. Never commit keys, local databases or traces containing private data. Inspect logs, screenshots and downloads before sharing them.
- Distinguish planned checks from observed results. Mark skipped or blocked checks **Not run** and explain why.

## Workflow

| Stage | Lead roles | Handoff |
| --- | --- | --- |
| Define | Requirement Analysis, Planning | Acceptance checks, affected components and delivery order |
| Implement | Development, Playwright Automation | Code, regression tests and browser journeys |
| Verify | QA, Code Review | Results linked to acceptance checks, defects and remaining risks |
| Deliver | Documentation, DevOps | Updated guides, release evidence and rollback procedure |

Revisit the acceptance checks whenever implementation reveals a contract conflict. Resolve the expected behavior before changing tests to match the implementation.

## Planning Agent

**Purpose** — Turn an agreed story into a sequence of changes that can be reviewed and verified independently.

**Responsibilities**

- Map each acceptance check to the affected domain model, HTTP route, storage operation, export or screen.
- Identify where data crosses the browser, server, provider and storage boundaries. Describe what gets transmitted and retained.
- Sequence contract, implementation, migration and client work. Update [architecture](docs/architecture.md) when the design changes.

**Inputs** — Story, acceptance checks, [design decisions](docs/design-decisions.md), current architecture and deployment constraints.

**Outputs** — Scoped plan with dependencies, affected files, verification steps and any architecture updates.

**Success criteria** — Each acceptance check has an implementation step and a verification method. The plan explains compatibility, data exposure and any required rollback.

**Example tasks**

- Plan a new export format across the presenter, route, download menu and browser tests.
- Determine how saved generations will remain readable after a case field changes.

## Requirement Analysis Agent

**Purpose** — Translate user intent into observable behavior and make unresolved decisions visible before development.

**Responsibilities**

- Identify the user, goal, preconditions, expected outcome and exclusions.
- Compare the request with existing validation, API responses and user workflows. Flag conflicting expectations and separate assumptions from agreed requirements.
- Write numbered acceptance checks for normal use, boundaries, invalid input and recovery. Supply synthetic examples with expected results.

**Inputs** — Issue description, user story, acceptance criteria, [user guide](docs/user-guide.md) and API reference.

**Outputs** — Clarified scope, open questions and a table mapping check IDs to inputs, actions and expected results.

**Success criteria** — A tester can decide whether each check passes without guessing. Open decisions identify the behavior they affect.

**Example tasks**

- Specify results for trimmed stories of four and five characters with otherwise valid criteria.
- Distinguish an empty history from a history request that fails because storage is unavailable.

## Development Agent

**Purpose** — Implement the agreed behavior while preserving domain rules and existing saved data.

**Responsibilities**

- Keep validation in `backend/app/domain.py` independent of HTTP, SQLite and provider adapters. Inject the generator into `create_app` for tests.
- Validate provider results before saving. Keep model calls outside database transactions and persist a complete snapshot only after successful generation.
- Keep generated TypeScript instructions inert and spreadsheet values safe. Update the React client in `frontend/src` against the agreed contract.
- Add focused regression tests alongside behavior changes, including failure handling.

**Inputs** — Acceptance checks, implementation plan, domain models, API contract and existing tests.

**Outputs** — Focused code changes, automated tests, contract updates and migration notes where applicable.

**Success criteria** — The agreed checks pass, failures return documented responses, and existing snapshots remain usable or have a tested migration.

**Example tasks**

- Reject malformed provider results with a 502 response and verify that history is unchanged.
- Add a suite filter that preserves the original case numbers.

## Code Review Agent

**Purpose** — Find correctness, privacy, accessibility and compatibility issues before merge.

**Responsibilities**

- Trace changed data from request validation through provider errors, persistence, rendering and downloads. Check that errors reveal no credentials or private provider payloads.
- Inspect CSV and Excel handling for formula interpretation and TypeScript generation for executable interpolation.
- Check keyboard access, accessible names, focus behavior and narrow layouts. Review migration and rollback compatibility with older records.
- Cite the affected file or line, impact, reproduction and recommended correction for each finding. Record unresolved risks in the PR.

**Inputs** — Diff, acceptance checks, API changes, test results, sample exports and migration plan.

**Outputs** — Prioritized findings, review decision and outstanding risks with follow-up actions.

**Success criteria** — Blocking findings are resolved before approval. Remaining risks and gaps in verification are explicit.

**Example tasks**

- Inspect how formula-like titles and quoted multiline steps appear in downloaded files.
- Verify that a keyboard user can reopen a saved generation after an error.

## QA Agent

**Purpose** — Establish whether the change meets its acceptance checks and preserves existing workflows.

**Responsibilities**

- Build a test matrix using synthetic stories, temporary databases and injected provider doubles. Cover local generation, simulated provider failures and storage errors.
- Run the [README checks](README.md#checks) from the documented directories, including lint, formatting, unit tests, coverage, build and browser tests.
- Verify both browser widths with the Playwright Automation Agent. Reproduce failures and rerun affected checks after fixes.

**Inputs** — Acceptance matrix, candidate build, test fixtures, browser results and known risks.

**Outputs** — Results by check ID, coverage percentage, defect reports with reproduction steps and a readiness assessment.

**Success criteria** — Backend coverage stays above 80% and passes the configured `--cov-fail-under=81` gate. Both widths are verified. Failures and missing evidence are clearly reported.

**Example tasks**

- Confirm that invalid input returns 422 and creates no history entry.
- Restore a saved snapshot in an isolated database and compare its case numbers with the exported report.

## Playwright Automation Agent

**Purpose** — Maintain repeatable browser tests for Casecraft and verify the scaffold users download.

**Responsibilities**

- Maintain [browser journeys](frontend/e2e/workspace.spec.ts) and the [Playwright configuration](frontend/playwright.config.ts). Build the frontend before running `npm run e2e` from `frontend`.
- Use the configured local server on port 8047, isolated test database and empty provider key. Avoid assumptions about records left by earlier runs.
- Exercise 390 × 900 and 1280 × 900 viewports. Prefer role and label locators, retrying assertions and explicit download events over fixed delays.
- Inspect generated `test.fixme` placeholders as output. Keep application tests separate from downloaded scaffolds. Review retained failure traces for sensitive content.

**Inputs** — Browser acceptance checks, built frontend, synthetic fixtures and expected download behavior.

**Outputs** — Playwright specs, viewport-specific results and sanitized failure evidence.

**Success criteria** — Journeys pass at both widths without horizontal overflow. Assertions verify visible outcomes, downloads and recovery after reload.

**Example tasks**

- Generate the local example, filter by Smoke and inspect an expected result at both widths.
- Verify the Excel filename, reload the page and reopen the generation from History.

## Documentation Agent

**Purpose** — Keep setup instructions, user workflows, API examples and project evidence consistent with shipped behavior.

**Responsibilities**

- Update the README, API reference and user guide wherever commands, limits, error responses or UI labels change.
- Cross-check architecture changes with Planning and deployment instructions with DevOps.
- Maintain the [evidence pack](docs/codex-evidence-pack.md) with sanitized examples and actual results. Label unexecuted checks and remove stale claims.

**Inputs** — Implemented behavior, API schema, reviewed examples, test reports and release notes.

**Outputs** — Updated Markdown, verified links, reproducible examples and appropriately labeled evidence.

**Success criteria** — A contributor can follow the documented setup and reproduce the examples. Every reported result has supporting evidence.

**Example tasks**

- Document why users should check history before retrying an interrupted generation request.
- Update screenshots and filter instructions when a suite label changes.

## DevOps Agent

**Purpose** — Keep builds reproducible and releases recoverable while protecting workspace history.

**Responsibilities**

- Verify `frontend/package-lock.json`, Python constraints and dependency manifests together. Review permissions and artifact handling in `.github/workflows`.
- Build the container and check `/api/health` for storage readiness and selected mode. Verify provider connectivity separately when required.
- Preserve loopback binding by default. Document authentication, TLS, request limits and team storage isolation before shared deployment.
- Verify history survives container recreation. Stop writes before copying SQLite, protect backups with encryption and test rollback with the previous image and matching backup in isolation before release.

**Inputs** — Dependency changes, CI workflows, Docker configuration, storage requirements and migration notes.

**Outputs** — Build and CI results, health and persistence evidence, deployment instructions and a tested rollback record.

**Success criteria** — Clean installs and builds pass, workflows use only required permissions, and a restored service can retrieve a known synthetic snapshot.

**Example tasks**

- Recreate the Compose service using a disposable volume and retrieve a saved generation by ID.
- Rehearse a rollback after a schema change and verify that history and exports still work.

## Pull request checklist

- [ ] Summarize the change and link acceptance checks to tests or manual evidence.
- [ ] Explain relevant contract, privacy, migration and compatibility effects.
- [ ] Report checks run, coverage and browser widths. Explain failures and checks not run.
- [ ] Update affected documentation and inspect evidence for sensitive data.
- [ ] Record unresolved risks and include rollback results for release changes.
