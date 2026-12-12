# Design decisions

## One service, one trust boundary

Vite builds static assets. FastAPI serves them alongside the API, avoiding a second deployment and cross-origin configuration. A separate Vite server proxies development requests. No accounts or tenant separation are implemented. This limits deployment to a trusted workspace. Add identity and record-level authorization before using a shared service for unrelated teams.

## Generation and validation

The app factory selects a callable from configuration. Both generators return the same Pydantic plan. The chat adapter requests JSON and separates system instructions from user data. A malformed or incomplete response fails before persistence. There is no hidden fallback or paid retry. A valid shape cannot guarantee correct business logic. Subject matter review remains necessary.

Local mode gives reproducible examples without disclosing data to a provider. It uses five patterns per requirement, capped at eight lines to stay within 40 cases. The first integer is only a candidate boundary. Validate related units and assumptions manually.

## Persistence and scale

An immutable JSON document preserves case order and the exact scaffold. A single insert avoids partial plans. This favors retrieval over reporting across cases. Introduce schema versions and a migration before incompatible snapshot changes. Move to a managed relational store and background workers before scaling writes or handling long-running inference at high concurrency.

## Output handling

Render plain text in React. Construct TypeScript locally with JSON-escaped titles, one-line comments and a fixed fixture vocabulary. Keep tests marked fixme until real assertions exist. Neutralize leading spreadsheet formula characters, strip unsupported control characters and indent Markdown values as code. Review files before import. Logs record IDs, counts and failure classes. Restrict access to traces, history and exports because they contain requirements.
