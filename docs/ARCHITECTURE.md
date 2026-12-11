# CloudPulse Architecture

## Overview

```text
React + Vite browser application
  Pages -> feature services -> Axios client (JWT)
                              |
                              v
Express REST API
  Routes -> authentication/role checks -> validation -> controllers
                                                   |          |
                                                   v          v
                                             Mongoose DB   Services
                                                          /        \
                                                   Audit logs   Telemetry provider
                                                                (simulated today)
```

The browser UI is JavaScript-only and organized by shared components, routes, contexts, pages, and API services. The Express application is assembled in `backend/src/app.js`; startup and MongoDB connectivity are handled by `backend/src/server.js`.

## Backend request flow

1. Helmet, CORS, JSON parsing, and rate limiting run in the Express app.
2. Each protected router applies JWT authentication. The current user and current role are loaded from MongoDB rather than trusted from client-supplied role fields.
3. Route validators check request data, while `allowFields` rejects unknown write properties to prevent mass assignment.
4. Controllers enforce resource-specific authorization and rules (including assignment-only Engineer incident changes).
5. Mongoose writes are recorded through the activity service where applicable.
6. Central error middleware returns a consistent failure envelope; database readiness is reported by `/api/health`.

## Frontend flow

- `App.jsx` registers protected routes. Admin-only analytics and team pages are role-gated in the frontend and again on the backend.
- `AppShell.jsx` provides responsive navigation, theme selection, global search, notification center, and account controls.
- `AuthContext` manages the session and redirects after a server-side 401. `ThemeContext` stores the selected theme locally while settings persist the preference to the account.
- Module-specific service files in `frontend/src/services/` keep HTTP access out of page components.
- Chart-heavy pages are lazy-loaded to keep route bundles separate.

## Monitoring integration seam

`TelemetryProvider` describes the backend monitoring provider contract. `SimulatedTelemetryProvider` implements deterministic telemetry with an explicit simulated mode/source. A future real provider can implement the same contract; the application must not claim real cloud telemetry until that connection exists.

## Security boundaries

- JWTs identify the user and token version; role decisions use the latest database user.
- Admin-only actions have backend `authorize("Admin")` middleware.
- Engineers may modify only incidents assigned to their own user ID.
- Viewers are read-only; hiding controls in the UI is not considered authorization.
- Production startup refuses missing/short JWT secrets and missing MongoDB URI.
- CORS origins are configured explicitly; no database or signing secret is exposed to the frontend.

## Deployment

The Vercel frontend rewrite supports client-side route refresh. The Render blueprint configures the API service and health path; MongoDB Atlas connection and secret values are supplied in the hosting dashboard, not in Git.
