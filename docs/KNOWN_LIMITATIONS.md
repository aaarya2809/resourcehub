# Known limitations

## Phase 7

- Registry DNS blocked dependency verification. No security clearance can be inferred from lint or source inspection. See TESTING.md for independent commands.
- The booking list returns resourceLabel or null. Members see active names only. Historical IDs remain filterable from visible results. Names reflect current metadata. Search pages contain up to 12 resources.
- Local loopback restrictions prevent HTTP and MongoDB integration verification. Browser layout, assistive technology and real database latency still need independent checks.
- Login and registration limits use per-process counters. Multiple instances need a shared store. Logout clears the cookie while a copied token remains usable until expiry or key rotation.
- For suspected exposure, rotate JWT_SECRET in the deployment secret manager across all instances, restart and verify old sessions fail. Replace affected database and admin credentials, revoke their old values and review access logs. Keep values out of source, logs and test fixtures.

## Phase 6

- Names and categories reflect current resource metadata. Missing references appear as Unknown. Reports accept an exact resource ID.
- A request uses one classification instant. Parallel reads can reflect concurrent writes. Reload after booking or cancellation. Paging and export recalculate independently, so status counts can change across a time boundary.
- CSV supports 5,000 resource groups. Narrow the date range or filter by ID for larger results. A spreadsheet may display the protective apostrophe.
- Recent and start-time queries have compound indexes with ID tie breaks. All-time summaries and rankings still scan matching records. Counts do not measure utilization against operating hours.

## Phase 5

Filtering by resource requires manually entering a 24-character MongoDB resource ID. The planned Phase 7 UI improvement is a resource-name selector that submits the selected resource’s ID through the existing API.

History shows current names and locations when available. Hidden resources and failed lookups fall back to IDs. Actor identities are IDs. The browser clock drives time labels and cancellation controls. The server decides eligibility and may reject a previously available slot. After a timeout, check history before trying again.

## Phase 4

Availability is a snapshot. Concurrent requests for one resource can cause transaction retries. Only successful creation reserves a slot. Standalone MongoDB cannot accept transactional bookings. Deactivation preserves booking history. List items and totals use separate reads and can shift during writes. All writers must use the resource version transaction because indexes alone permit overlaps. A single local replica does not exercise failover. The independent MacBook run passed 32/32 backend tests, including all nine booking tests and five added regressions. The earlier 17 frontend tests and both scoped audits passed.

Automated API integration and database tests passed. The developer deferred manual Postman testing because the Postman app or Desktop Agent was not working on the MacBook. See the [saved walkthrough](TESTING.md#manual-postman-check-on-a-disposable-database-deferred).

## Phase 3

The developer confirmed the React key-spreading warnings were resolved in the final MacBook frontend run. The [manual browser checklist](TESTING.md#pending-manual-checks-on-an-approved-test-deployment) remains partially outstanding.

- Literal substring searches can scan the collection. Offset pagination and separate count queries suit small catalogues and can shift during concurrent edits.
- Deactivation hides a record from members and retains its data. Active means published. Availability, booking, reporting and permanent deletion are outside Phase 3.
- Local fictional samples are isolated from the Atlas-backed server. The manual seed command cannot populate the configured Atlas database.
- The sandbox blocked localhost binding. The developer independently passed all 22 backend tests on a MacBook on 2026-12-23. Manual verification covered administrator login, layout, sidebar navigation, Manage Resources, creation and editing. [Remaining checks](TESTING.md) include member access, status changes, recovery, responsive layouts and keyboard behavior.
- The latest backend production and frontend audits each reported zero vulnerabilities. The earlier two moderate backend development dependency findings remain open.

## Phase 2 limitations

- Logout clears the current browser cookie. A copied signed token remains usable until expiry. Roles are fetched from MongoDB on authenticated requests. An open page can show stale information until refresh or another API request.
- Login throttling counts failed requests per IP within one process, five per 15 minutes. Restarts clear counters. Shared IPs can share limits. Review trusted proxy configuration and shared storage before scaling.
- Deploy the UI and API on the same site over HTTPS with the exact browser origin configured. Serve the SPA entry point on direct page loads. Cross-site cookies are unsupported.
- Phase 2 used placeholder dashboards and a test-only restricted endpoint. Phase 3 dashboards display API totals and resource writes enforce the administrator role on the server.
- The developer's full backend audit found two moderate development dependency vulnerabilities involving nodemon and minimatch. The backend production and frontend audits found zero vulnerabilities.
- The developer verified live frontend and backend communication, Atlas connectivity, the registered name on the regular dashboard and access with a configured administrator account. Atlas transactions, live member denial, session expiry, logout, recovery and responsive layouts remain unverified.
- The sandbox blocked localhost binding with `EPERM`. Independent [MacBook verification](TESTING.md) covered all 17 backend tests, including registration throttling.
- Registration counts all attempts separately from login, five per IP per 15 minutes. The same process and shared IP limitations apply. HTTP 409 for existing emails still reveals membership. Review duplicate-account messaging before public deployment.
