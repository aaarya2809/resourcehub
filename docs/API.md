# ResourceHub API

## Phase 6 dashboard GET requests

All routes below require a session cookie, send `Cache-Control: no-store` and reject bodies, unknown keys and repeated query fields. JSON success uses HTTP 200 and `{ success: true, data }`. Invalid input returns 400, missing sessions 401 and insufficient privileges 403.

| Route | Access and response data |
| --- | --- |
| `/api/dashboard/me` | Any signed-in user, no parameters. Returns activeResources, personal bookings, nextReservation or null and recent (latest five creations). Administrators also see only their own reservations here. |
| `/api/dashboard/admin` | Administrator, no parameters. Returns totalUsers, resources (total, active, inactive), bookings, recent, upcomingReservations (first five), categories (inventory counts), activity (30 IST creation days including today, zero-filled), topResources (five by lifetime bookings including cancellations). |
| `/api/dashboard/reports` | Administrator. Returns filters, bookings, categories (booking counts) and resources (items, page, total groups, totalPages). Items have _id, name, category and all five booking counts. Sorted by descending total then ascending ID. |
| `/api/dashboard/reports.csv` | Administrator. Returns UTF-8 text/csv attachment `resourcehub-bookings-FROM-to-TO.csv` across all groups. Above 5,000 groups returns 413. Narrow the filters. |

Each JSON result includes a UTC asOf instant. Booking counts include total, cancelled, upcoming (confirmed start after asOf), ongoing (confirmed start inclusive and end exclusive) and completed (confirmed end at or before asOf). Cancellation takes precedence. Reservation lists expose _id, resource, resourceName, startAt, endAt, createdAt and stored status. Chart points contain name and count, plus _id for top resources.

Both reports require real YYYY-MM-DD dates from and to spanning 1–366 inclusive days. Optional resourceId is 24 hexadecimal characters. Only JSON accepts page (positive integer starting at 1, 25 groups per page). A reservation must **start** between 00:00 IST on from and 00:00 IST after to, excluding the latter. Existing booking lists use overlap. Cancelled reservations count in both reports.

CSV columns are Resource ID, Resource, Category, Total, Upcoming, Ongoing, Completed, Cancelled. Empty results contain just the header. Fields are quoted, embedded quotes doubled, newlines preserved and records separated by CRLF. Formula-like text receives a leading apostrophe.

## Phase 4 bookings

The Phase 5 client interprets reservation and filter inputs in IST (UTC+05:30), sends UTC ISO timestamps ending in `Z` and displays times in `Asia/Kolkata`. A window matches when `endAt > from` and `startAt < to` for the supplied bounds. The resource filter accepts a 24-character hexadecimal `resourceId`.

Availability is advisory. Edits invalidate pending checks. The client guards repeated confirmation clicks and leaves the final overlap check to the creation transaction. After an uncertain write, check history before retrying. Cancellation refreshes history after success, 404 or 409.

Booking responses contain IDs for `resource`, `user` and, when present, `cancelledBy`. Look up current resource details separately. Send only `resourceId`, `startAt` and `endAt` on creation and an empty JSON object on cancellation. The session supplies the actor.

All paths below require a session cookie. POST and PATCH also require the configured Origin, `X-ResourceHub-Request: 1` and JSON. Use 24-digit hexadecimal IDs and ISO timestamps with Z or a numeric offset. Dates are stored in UTC. Intervals include the start and exclude the end, so adjacent bookings are valid.

- POST `/api/bookings` with `{"resourceId":"0123456789abcdef01234567","startAt":"2030-06-01T09:00:00Z","endAt":"2030-06-01T10:00:00Z"}` creates a confirmed booking for the signed-in user (201). The start must be in the future and the end later. Only active resources can be booked. The transaction increments bookingVersion before checking confirmed overlaps. Conflicts abort the increment and return 409.
- GET `/api/bookings` returns items, page, limit, total and totalPages in data. Members see their own records and admins see all. Filter by resourceId, status (confirmed or cancelled), from and to (overlapping window). Page defaults to 1 and limit to 12, maximum 50. Results sort by startAt then _id descending. Past bookings remain in history, identifiable by endAt.
- GET `/api/bookings/:id` returns a visible booking, including after resource deactivation.
- GET `/api/resources/:id/availability?startAt=2030-06-01T09:00Z&endAt=2030-06-01T10:00Z` returns only an available boolean inside data for an active resource. Encode plus signs in offsets as %2B.
- PATCH `/api/bookings/:id/cancel` with `{}` allows the owner or an admin to cancel a future confirmed booking. The response retains the booking with cancelledAt, cancelledBy and cancelled status. The slot becomes available again.

Unknown fields and invalid input return 400. Missing sessions return 401, invalid CSRF checks 403, inaccessible or missing records 404, and unavailable transactions 503. Repeated or late cancellations return 409.

## Phase 3 resources

On 2026-12-23 the developer reported 22/22 backend tests passing across seven files on a MacBook before the frontend-only React key correction. The correction left the API contract unchanged. Resource tests cover session and role checks, CSRF, visibility, filtered counts, invalid input and protected-field rejection. See [test evidence](TESTING.md) for the separate runs.

Use the session cookie and the base URL `http://localhost:5001/api`. POST and PATCH require the configured Origin, `X-ResourceHub-Request: 1` and JSON. Responses disable caching. Success wraps the record or page in `{"success":true,"data":...}`.

| Method and path | Member | Administrator |
| --- | --- | --- |
| GET /resources | Active only | All by default |
| GET /resources/:id | Active only | Any status |
| POST /resources | 403 | 201 active record |
| PATCH /resources/:id | 403 | 200 partial edit |
| PATCH /resources/:id/status | 403 | 200 explicit state |

Reads return 200. IDs are 24 hexadecimal characters. Both catalogue views request `status=active`. Members requesting inactive or all receive 403. Missing and concealed records both return 404. There is no DELETE endpoint.

Example creation body

```json
{"name":"Studio","description":"Quiet desks","location":"East","category":"Workspace","capacity":4,"amenities":["Monitor"]}
```

Name and location require 1–120 trimmed characters, description 1–2000. Category must be Meeting Room, Lab Equipment or Workspace. Capacity must be a positive safe integer JSON number. Amenities default to an empty array and accept up to 20 trimmed strings of 1–80 characters without controls or case-insensitive duplicates. The other five fields are required on creation.

An edit such as `{"capacity":6}` preserves omitted fields. Only the status endpoint accepts `{"isActive":false}` or `{"isActive":true}`. Repeating a state preserves it. Resources start active with bookingVersion zero. Clients cannot write IDs, timestamps or versions. Empty edits, unknown fields, dotted keys, operators and nested values are rejected.

GET /resources accepts each parameter once. Search with `search` for a literal case-insensitive name or location substring up to 120 trimmed characters. Combine with exact `category`, exact trimmed `location`, positive integer `minCapacity`, and `status` (active, inactive, all). Positive `page` defaults to 1 and `limit` to 12 with a maximum of 50. Unknown, repeated or structured keys and unsafe offsets fail. Results sort by name then _id ascending. Data contains items, page, limit, total and totalPages. Counts apply the same filters. Pages beyond the end contain no items.

Errors follow `{"success":false,"message":"Resource not found"}`. Expect 400 for invalid requests or malformed IDs, 401 for missing or expired sessions, 403 for permissions or CSRF, 404 for missing or hidden records, 413 for oversized bodies, 415 for non-JSON writes, 503 for database unavailability and 500 for unexpected errors.

## Phase 2 authentication

Exhausting the registration limit leaves login available, and exhausting the login limit leaves registration available. See the [registration regression checks](TESTING.md#registration-limit-verification).

Each IP gets five registration attempts per 15 minutes per server process. All requests reaching the registration route count, including successes, validation errors and duplicates. Login has a separate limit of five failures per 15 minutes. Further attempts return HTTP 429 with `{"success":false,"message":"Too many attempts"}`.

Development base URL is http://localhost:5001/api. GET /health remains public and reports liveness independently of database availability.

Use credentials on browser requests. POST requests require the exact CLIENT_URL Origin, X-ResourceHub-Request set to 1 and Content-Type application/json. Send only the fields listed below.

| Endpoint | JSON body | Success |
| --- | --- | --- |
| POST /auth/register | name, email, password | 201 profile without login |
| POST /auth/login | email, password | 200 profile and session cookie |
| GET /auth/me | none | 200 current profile |
| POST /auth/logout | {} | 200 and cleared cookie even after expiry |

All fields are strings. Trimmed names must be 1–80 characters. Email is trimmed and lowercased. Passwords retain whitespace and require at least eight characters and at most 72 UTF-8 bytes. Public registration always creates a user.

Success returns success true with data containing id, name, email and role for profile responses. Logout returns only success true. Session responses disable caching. The resourcehub cookie uses HttpOnly, SameSite=Lax and path / with Secure in production. Default lifetime is one hour.

Errors return success false and a message. Expect 400 for invalid input, 401 for invalid credentials or session, 403 for denied origin, header or role, 404 for unknown routes, 409 for duplicate email, 413 for oversized requests, 415 for unsupported media, 429 for throttling, 503 for unavailable database and 500 for unexpected failures.
