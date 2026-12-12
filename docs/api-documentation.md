# HTTP contracts

Same origin. JSON requests and responses except attachment downloads. Interactive schema at [/docs](http://127.0.0.1:8000/docs). Default mode shares a workspace. With PUBLIC_DEMO=1, preserve the HTTPS session cookie across requests. History is scoped to that browser session. Other sessions receive 404 for detail and export requests.

|Method and path|Success|
|---|---|
|GET /api/health|200 with status ok and source AI or Local templates|
|POST /api/generations|201 with saved snapshot|
|GET /api/generations?offset=0|200 with up to 30 summaries newest first, offset 0–100000000|
|GET /api/generations/{id}|200 with saved snapshot for UUID|
|GET /api/generations/{id}/export/{fmt}|200 attachment, fmt is csv, xlsx, md or spec.ts|

Example POST body

```json
{"story":"As a member I want to sign in","criteria":"Lock after 5 attempts.\nValid credentials open my account."}
```

Trimmed lengths are 5–3000 for story and 3–6000 for criteria. Summaries include id, created (UTC ISO 8601) and the first 100 story characters. Snapshots include full story, criteria, source, script and cases. Each POST creates a new UUID.

Each of 5–40 cases has title, kind (Positive, Negative, Boundary, Edge, API), suite (Smoke, Sanity, Regression), steps (1–12 strings) and expected. Strings inside cases are limited to 500 characters. Every kind and suite must occur. TC numbers are one-based positions within a snapshot.

Errors carry detail. 422 indicates invalid input and includes validation details. 404 means unknown generation. 502 means the provider request or output failed validation. 503 indicates a database error. Check history before retrying an interrupted POST. Provider requests use a 60-second HTTPX timeout per network operation.
