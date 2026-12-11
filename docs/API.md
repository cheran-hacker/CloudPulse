# API Reference

Base URL: `http://localhost:5000/api`. Protected calls use `Authorization: Bearer <JWT>`.

Successful responses generally use `{ "success": true, "message": "...", "data": ... }`; paginated list responses also include a `pagination` object. Failures use `{ "success": false, "code": "...", "message": "...", "errors": [...] }`.

## Health and authentication

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/health` | Public | Read API and MongoDB readiness; HTTP 503 if MongoDB is disconnected |
| POST | `/auth/login` | Public, rate-limited | Validate email/password and issue JWT |
| POST | `/auth/demo/register` | Development only | Create a demo Viewer account; role fields are rejected |
| GET | `/auth/me` | Authenticated | Return the current safe user profile |

There is no server logout endpoint; the client removes its JWT. Password changes increment the token version and invalidate existing tokens.

## Infrastructure and services

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/infrastructure?page=&limit=&search=&environment=&status=&category=` | Authenticated | Search/filter/paginate resources |
| GET | `/infrastructure/:id` | Authenticated | Resource detail |
| POST | `/infrastructure` | Admin | Register a resource |
| PATCH | `/infrastructure/:id` | Admin | Update a resource |
| DELETE | `/infrastructure/:id` | Admin | Delete a resource and write an activity event |
| GET | `/services?page=&limit=&search=&environment=&status=` | Authenticated | Search/filter/paginate services |
| GET | `/services/:id` | Authenticated | Service detail, owner, and dependencies |
| POST | `/services` | Admin | Create a service |
| PATCH | `/services/:id` | Admin | Update service and append health history on status change |
| DELETE | `/services/:id` | Admin | Delete only if no dependencies/resources/incidents reference it |

## Monitoring and incidents

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/monitoring/telemetry?range=1h\|6h\|24h\|7d\|30d` | Authenticated | Deterministic simulated telemetry; response identifies source/mode |
| GET | `/monitoring/overview?range=...` | Authenticated | Dashboard summary and demo trend data |
| GET | `/incidents?page=&limit=&search=&severity=&status=` | Authenticated | Filter/paginate incidents |
| GET | `/incidents/:id` | Authenticated | Incident details and full timeline |
| GET | `/incidents/assignees` | Admin | List active Engineers eligible for assignment |
| POST | `/incidents` | Admin | Create an incident |
| PATCH | `/incidents/:id/assign` | Admin | Assign an active Engineer and notify them |
| PATCH | `/incidents/:id/status` | Admin or assigned Engineer | Move through allowed non-resolved lifecycle states |
| POST | `/incidents/:id/notes` | Admin or assigned Engineer | Add an investigation timeline note |
| POST | `/incidents/:id/resolve` | Admin or assigned Engineer | Record resolution and timestamp |

## Activity and analytics

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/activity-logs?page=&limit=&search=&action=&actor=&from=&to=` | Authenticated | Query actual activity records |
| GET | `/activity-logs/actors` | Authenticated | Return users with recorded activity |
| GET | `/analytics/summary?range=7d\|30d\|90d\|365d` | Admin | Aggregate availability, health, incidents, utilization, and performance |
| GET | `/analytics/export.csv?range=...` | Admin | Download the analytics CSV report |

## Team, settings, notifications

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/team/users?page=&limit=&search=&role=&status=` | Admin | List workspace accounts |
| POST | `/team/users` | Admin | Create an account with an initial password (no email is sent) |
| PATCH | `/team/users/:id` | Admin | Update name, role, or status; keep one active Admin |
| GET/POST | `/team` | Admin | List/create teams |
| PATCH/DELETE | `/team/:id` | Admin | Update/delete teams |
| GET/PATCH | `/settings/profile` | Authenticated | Read/update current-user profile |
| PATCH | `/settings/password` | Authenticated | Verify current password, change hash, revoke sessions |
| GET/PATCH | `/settings/preferences` | Authenticated | Read/update theme and notification preferences |
| GET/PATCH | `/settings/configuration` | Admin | Read/update safe workspace settings |
| GET | `/notifications?page=&limit=` | Authenticated | List notifications for the current user |
| PATCH | `/notifications/:id/read` | Authenticated | Mark own notification as read |
| PATCH | `/notifications/read-all` | Authenticated | Mark all own notifications as read |

## Validation and pagination

Page sizes default to 20 and are clamped to 100. API write routes validate types/enums and reject unknown request fields. MongoDB references are checked where a write depends on an existing user or service. Admin and Engineer write permissions are enforced server-side.
