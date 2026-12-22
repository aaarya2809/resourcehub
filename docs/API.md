# Phase 2 API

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
