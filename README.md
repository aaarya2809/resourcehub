# ResourceHub

## Phase 6 dashboards and reports

Members open **Dashboard** at `/dashboard` for personal counts, the next reservation and recent bookings. **Browse Resources** and **Book a Resource** both start with resource selection. Choose a resource to open its booking form. **My Bookings** opens personal history.

Administrators use `/admin/dashboard` for account and inventory totals, reservation lists and four charts covering daily creations, booking status, categories and top resources. Shortcuts lead to **Manage Resources**, **Manage Bookings** and **Reports**. At `/admin/reports`, apply an IST start-date range and optional resource ID. Export CSV uses the applied filters across all pages.

The React views use credentialed Axios requests with cancellation. Express authenticates the session, checks administrator access and runs connection-scoped MongoDB aggregations. See [API contracts](docs/API.md), [verification](docs/TESTING.md) and [limitations](docs/KNOWN_LIMITATIONS.md).

## Phase 5 bookings

Phase 5 is complete. The developer reported 64/64 automated tests passing on a MacBook and completed manual browser testing. See [verification results](docs/TESTING.md) and [known limitations](docs/KNOWN_LIMITATIONS.md).

Sign in and select **Book** on an active resource or its detail page. Enter both dates and times in IST, optionally check availability, then review and confirm. If confirmation times out, check history before submitting again.

Members use **My Bookings** (`/bookings`). Admins use **Manage Bookings** (`/admin/bookings`) for all records. Filter by resource ID, status or overlapping IST window. Open **Details** to inspect a booking. Cancelling a future confirmed booking keeps it in history.

## Phase 4 verification

The developer’s independent MacBook run passed 32/32 backend tests across 8 files in 3.83 seconds, including 9/9 booking tests and all five review regressions. The earlier frontend run passed 17/17. Both lints, the production build and Git diff check passed. Backend production and frontend audits reported zero vulnerabilities.

Automated API integration and database tests passed. The developer deferred manual Postman testing because the Postman app or Desktop Agent was not working on the MacBook. See the [saved walkthrough](docs/TESTING.md#manual-postman-check-on-a-disposable-database-deferred).

The [booking API](docs/API.md) requires MongoDB transactions on a replica set for creation. Use the [isolated verification suite](docs/TESTING.md) for local development.

Smart Resource Booking and Management System · Frigga Cloud internship assessment

Phase 3 adds resource management to the existing cookie sessions and role-based dashboards. The welcome screen and health API remain public.

## Phase 3 verification — 2026-12-23

The developer verified 22/22 backend tests on a MacBook before the frontend correction. After the fix, all 17 frontend tests passed locally in 1.22 seconds without React key-spreading warnings. Frontend lint passed and the production build took 838 ms. Backend lint and Git formatting also passed.

The backend production and frontend audits reported zero vulnerabilities. Two moderate backend development dependency findings remain open. See [verification details and remaining manual checks](docs/TESTING.md).

## Browse and manage resources

With the client on port 5173 and API on 5001, sign in and open **Resources**. Enter a name or location fragment, choose a category, exact location or minimum capacity and select **Apply filters**. Open a card by name. **Back to resources** restores the page and filters. Active means published. Select **Book** to reserve an active resource. Reporting remains deferred.

Administrators can use **Manage Resources** to add or edit records, enter amenities one per line and confirm activation or deactivation. The catalogue shows only active records for both roles. Dashboard counts come from the dashboard API.

### Optional fictional samples

Only after separate approval, with a local MongoDB instance running in a non-production environment, run `npm --prefix server run seed:resources -- --confirm`. The command targets only `mongodb://127.0.0.1:27017/resourcehub_dev`. It inserts nine fixed-ID samples and preserves existing records on repeat runs. It never runs automatically. The application still requires its configured Atlas connection, so these local records will not appear in the Atlas-backed catalogue.

See [API](docs/API.md), [testing](docs/TESTING.md) and [limitations](docs/KNOWN_LIMITATIONS.md).

## Local setup

Use Node.js 24.9.0 and npm 11. Run commands from the repository root. For a fresh checkout only, install from the lockfiles.

```sh
npm --prefix client ci
npm --prefix server ci
cp -n client/.env.example client/.env
cp -n server/.env.example server/.env
```

The copy commands preserve existing files on macOS. Before starting Express, generate a private key locally with `openssl rand -hex 32`. Store the 64 hexadecimal characters only in server/.env as JWT_SECRET. Never paste the output into chat or logs. Set JWT_EXPIRES_IN=1h or a shorter positive duration using s, m or h. Both startup and check:health require signing settings. Keep existing private values intact. In development a blank MONGODB_URI allows health checks but database operations return 503.

### Manual administrator setup

Only an authorized operator should run this against an explicitly selected database. Verify the target privately. Set ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD in the private server environment for this invocation only. Use a new email and a unique password meeting the API requirements. Run `npm --prefix server run seed:admin` once and remove the seed-only settings. Existing accounts cannot be promoted or overwritten. Never use the seed command in automated tests.

Start Express in terminal 1.

```sh
npm --prefix server run dev
```

Start Vite in terminal 2 from the same repository root.

```sh
npm --prefix client run dev
```

Open http://localhost:5173. The React page uses Axios to check GET http://localhost:5001/api/health on load and when you click **Check again**. Try stopping and restarting Express to verify recovery. Check the layout at mobile and desktop widths.

Defaults are PORT=5001 and VITE_API_URL=http://localhost:5001/api. CLIENT_URL must match the exact browser origin without a trailing slash. Restart both processes after edits. VITE variables are public.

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

## Phase 2 results — 2026-12-22

The developer confirmed frontend-to-backend connectivity and a successful MongoDB Atlas connection. The regular dashboard displayed the registered user's name. The administrator account was configured and the admin dashboard opened successfully. Git formatting passed and both private environment files are ignored and untracked.

All seven mocked client tests, both linters and the client build passed. Local port restrictions blocked part of the server suite, and registry DNS errors prevented fresh audits. See [testing](docs/TESTING.md) for the breakdown and outstanding checks.

## Phase 1 results

On 2026-12-22 the developer verified the MacBook setup with Vite on 5173 and Express on 5001. The page displayed **API online**, the health endpoint returned HTTP 200 and the server reported a connected Atlas database after startup. Both backend test files passed locally (6/6 tests).

Both linters, the two mocked frontend tests and the Vite build passed during the earlier review. The review environment blocked three Supertest requests at socket creation. Atlas transactions and responsive layouts across device widths remain unverified.

The developer subsequently verified the Phase 1 baseline locally. See the activity log for separate Phase 2 results.

### Historical Phase 1 dependency audit

| Scope | Latest reported findings |
| --- | --- |
| Frontend | 0 vulnerabilities |
| Backend production dependencies (`--omit=dev`) | 0 vulnerabilities |
| Backend including development dependencies | 2 moderate findings |

The two moderate findings involve `minimatch`, installed indirectly through the development tool `nodemon`. They remained after running `npm audit fix` in `server/`. Track a compatible update and repeat the full backend audit and regression tests before closing this limitation. See the [activity log](docs/CODE0_ACTIVITY_LOG.md).
