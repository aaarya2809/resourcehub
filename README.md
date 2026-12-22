# ResourceHub

Smart Resource Booking and Management System · Frigga Cloud internship assessment

Phase 1 provides a React welcome screen and an Express health API. Booking and authentication are future work.

## Local setup

Use Node.js 24.9.0 and npm 11. Run commands from the repository root. For a fresh checkout only, install from the lockfiles.

```sh
npm --prefix client ci
npm --prefix server ci
cp -n client/.env.example client/.env
cp -n server/.env.example server/.env
```

The copy commands preserve existing files on macOS. For a database-backed startup, configure Atlas below before starting Express. For a UI-only connectivity check, leave MONGODB_URI blank in a fresh development setup.

Start Express in terminal 1.

```sh
npm --prefix server run dev
```

Start Vite in terminal 2 from the same repository root.

```sh
npm --prefix client run dev
```

Open http://localhost:5173. The React page uses Axios to check GET http://localhost:5001/api/health on load and when you click **Check again**. Try stopping and restarting Express to verify recovery. Check the layout at mobile and desktop widths.

Development defaults work without environment files. Existing overrides take precedence. To use the defaults, set only `PORT=5001` in server/.env and `VITE_API_URL=http://localhost:5001/api` in client/.env if needed. Keep other settings intact. CLIENT_URL must match the exact browser origin without a trailing slash. Restart both processes after edits. VITE variables are public.

## MongoDB Atlas

1. Choose a transaction-capable Atlas replica set, create a database user with read/write access limited to resourcehub and allow your current IP in network access.
2. Copy the Node.js driver connection string from Connect in Atlas. Replace placeholders locally, percent-encode special characters in credentials and set the database path to /resourcehub before the query string. Store the result only as MONGODB_URI in server/.env. Never share the URI or commit it.
3. Restart the server. With a URI configured, Mongoose must connect and ping before the server listens. Production requires both MONGODB_URI and CLIENT_URL. A blank development URI yields database state unconfigured.
4. Run the health check below. A connected result verifies startup connectivity, not transaction support. API online in the browser only indicates API reachability.

## Verification

```sh
npm --prefix server test
npm --prefix server run check:health
npm --prefix server run lint
npm --prefix client test
npm --prefix client run lint
npm --prefix client run build
```

Supertest and check:health require permission to open temporary local ports. The latter starts its own listener. Run these commands in a normal local terminal if a sandbox blocks them.

## Phase 1 results

On 2026-12-22 the developer verified the MacBook setup with Vite on 5173 and Express on 5001. The page displayed **API online**, the health endpoint returned HTTP 200 and the server reported a connected Atlas database after startup. Both backend test files passed locally (6/6 tests).

Both linters, the two mocked frontend tests and the Vite build passed during the earlier review. The review environment blocked three Supertest requests at socket creation. Atlas transactions and responsive layouts across device widths remain unverified.

The latest local check confirmed that `GET /api/health` returned HTTP 200 with `database: connected` for MongoDB Atlas. Git ignores both `client/.env` and `server/.env`. The test counts above predate the audit fix. A full regression run after the fix has not been reported.

### Local dependency audit and known limitation

| Scope | Latest reported findings |
| --- | --- |
| Frontend | 0 vulnerabilities |
| Backend production dependencies (`--omit=dev`) | 0 vulnerabilities |
| Backend including development dependencies | 2 moderate findings |

The two moderate findings involve `minimatch`, installed indirectly through the development tool `nodemon`. They remained after running `npm audit fix` in `server/`. Track a compatible update and repeat the full backend audit and regression tests before closing this limitation. See the [activity log](docs/CODE0_ACTIVITY_LOG.md).
