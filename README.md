# CloudPulse

**See Everything. Detect Earlier. Respond Smarter.**

CloudPulse is an enterprise-style cloud infrastructure monitoring and incident coordination demo. It brings resource inventory, service ownership, simulated telemetry, incident response, audit activity, analytics, teams, and account settings into one application.

> **Demo mode:** This repository does not connect to AWS, Azure, Google Cloud, or a real monitoring provider. The dashboard and monitoring center label deterministic simulated telemetry. Application inventory, incidents, users, settings, and activity are MongoDB-backed when a MongoDB instance is configured.

## Live Demo

- **Frontend (Vercel):** https://cloud-pulse-seven.vercel.app/
- **Backend API (Render):** https://cloudpulse-ecuk.onrender.com/
- **Health Check:** https://cloudpulse-ecuk.onrender.com/api/health

## Problem and objectives

Infrastructure and service health can be spread across disconnected tools, making it harder for engineering teams to recognize degradation and coordinate response. CloudPulse demonstrates a single operational workspace with clear data provenance, role-enforced APIs, auditable changes, and a provider interface that can be extended when a real monitoring integration is available.

## Features

- Overview dashboard with resource/service health, incident trends, and recent application activity.
- Infrastructure inventory with search, environment/status filters, pagination, details, and Admin CRUD.
- Service ownership, environment mapping, dependencies, health history, and Admin CRUD.
- Monitoring center with selectable time ranges and simulated CPU, memory, disk, network, response-time, error-rate, and uptime charts.
- Incident lifecycle with severity, assignment, investigation notes, status timeline, resolution details, and assigned-Engineer permissions.
- Activity log populated by application actions, with user/type/date/search filters and pagination.
- Admin analytics with availability, incident/resolution, utilization, service-health, and performance charts plus CSV export.
- Admin team/user/role management and account-level profile, password, notification, theme, and workspace configuration.
- JWT authentication, bcrypt password hashing, input validation, role authorization, Helmet, CORS allow-listing, and rate limiting.

## Technology stack

| Area | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript, Bootstrap 5.3, custom CSS, React Router, Framer Motion, Recharts, Lucide React, Axios, React Hot Toast |
| Backend | Node.js, Express, MongoDB, Mongoose, JWT, bcryptjs, express-validator, Helmet, CORS, express-rate-limit |
| Tests | Node.js built-in test runner, Vitest, Testing Library |

## Architecture

The React application uses a shared responsive shell and reusable components. UI pages call service modules under `frontend/src/services/`, which send requests through an Axios client that attaches the stored JWT and clears expired sessions. Express routes apply authentication, role checks, and request validation before modular controllers call Mongoose models and activity/telemetry services.

Simulated monitoring implements the same provider contract intended for future real telemetry integrations. The application reports that provider connectivity is absent instead of representing demo measurements as actual cloud data.

See [Architecture](docs/ARCHITECTURE.md), [API reference](docs/API.md), and [Database design](docs/DATABASE.md).

## Folder structure

```text
backend/
  src/
    config/           Environment and MongoDB configuration
    controllers/      REST endpoint handlers
    middleware/       Authentication, authorization, validation, errors
    models/           Mongoose schemas
    routes/           REST route modules
    services/         Activity, incident lifecycle, telemetry provider
    validators/       Request validation chains
    utils/            API response and pagination/search helpers
  test/               Backend tests
frontend/
  src/
    components/       Shared UI components
    context/          Authentication and theme state
    layouts/          Responsive application shell
    pages/            Product modules
    routes/           Protected route behavior
    services/         API clients by product area
    styles/           Design system and responsive styling
docs/                 API, architecture, database, testing, Code0 report
plans/                Workspace plan location
```

## Database design

MongoDB collections are defined as Mongoose models: `User`, `Team`, `Infrastructure`, `Service`, `Metric`, `Incident`, `ActivityLog`, `Notification`, and `SystemSetting`. Schemas use timestamps, ObjectId references, validation, and query indexes. Demo seed records carry explicit simulated/demo markers.

See [Database design](docs/DATABASE.md) for fields, relationships, and indexes.

## Authentication and authorization

- Sign-in issues a signed JWT. Passwords are bcrypt-hashed and never returned by API responses.
- Backend routes enforce Admin, Engineer, and Viewer permissions; frontend route/button visibility is supplementary.
- Admins manage infrastructure, services, incidents, teams, analytics, and workspace configuration.
- Engineers can update incidents assigned to them, add investigation notes, and resolve assigned incidents.
- Viewers have read-only access to permitted operational data.
- Password changes increment the user's token version, invalidating prior sessions.
- Demo self-registration can only create Viewer accounts; it cannot assign privileged roles.

## Installation

Requirements: Node.js 20 or later, npm, and MongoDB (local or MongoDB Atlas).

1. Copy `backend/.env.example` to `backend/.env` and set `MONGODB_URI` and a long random `JWT_SECRET`.
2. Copy `frontend/.env.example` to `frontend/.env` if the API is not at `http://localhost:5000/api`.
3. Install dependencies:

   ```sh
   cd backend && npm install
   cd ../frontend && npm install
   ```

4. In a separate terminal, start MongoDB and seed the local demo records:

   ```sh
   cd backend && npm run seed
   ```

5. Start the API and frontend in separate terminals:

   ```sh
   cd backend && npm run start
   cd frontend && npm run dev
   ```

Open the Vite URL (normally `http://localhost:5173`). The backend health endpoint is `http://localhost:5000/api/health`; it returns HTTP 503 with a degraded state if MongoDB is disconnected.

## Environment variables

Backend variables are documented in `backend/.env.example`: `PORT`, `NODE_ENV`, `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, and `CORS_ORIGINS`. Never commit `.env` files. Production startup requires an explicitly configured MongoDB URI and a JWT secret of at least 32 characters.

Frontend uses `VITE_API_BASE_URL`; do not put server secrets in Vite environment variables.

## Development and test commands

```sh
cd backend && npm test
cd backend && npm run start
cd frontend && npm test
cd frontend && npm run build
```

See [Testing report](docs/TESTING.md) for the checks executed during this work and database-dependent checks not run.

## Local demo accounts

Run the demo seeder only against a local/development database. It refuses to run when `NODE_ENV=production`.

| Role | Email | Password |
|---|---|---|
| Admin | `admin@cloudpulse.demo` | `Admin123!` |
| Engineer | `engineer@cloudpulse.demo` | `Engineer123!` |
| Viewer | `viewer@cloudpulse.demo` | `Viewer123!` |

These are public demo credentials, not suitable for a shared or production deployment. Change them immediately if demo data is used outside a local environment. The seeder does not reset existing users' passwords.

## Deployment

- **Frontend (Vercel):** Deploy `frontend/`; use `npm run build`, output directory `dist`, and set `VITE_API_BASE_URL` to the Render API URL ending in `/api`. `frontend/vercel.json` provides SPA route fallback.
- **Backend (Render):** Deploy the root `render.yaml` blueprint. Configure `MONGODB_URI`, `JWT_SECRET` (32+ random characters), and `CORS_ORIGINS` in Render's secret environment settings. The health path is `/api/health`.
- **Database (MongoDB Atlas):** Create a database user with only the required application permissions, restrict network access to the Render service where feasible, and keep the connection string in Render secrets.

Deployment manifests contain no credentials. Keep the frontend origin in `CORS_ORIGINS` and do not use `*` in production.

## Screenshots

Screenshots have not yet been captured.

## Known limitations

- No real AWS, Azure, Google Cloud, or external monitoring integrations are connected. Telemetry is simulated and labelled.
- A MongoDB instance is required for authentication and database-backed modules. The local API health check returned `database: connected`; full MongoDB CRUD, analytics aggregation, seeding, and deployment were not verified.
- Email delivery, password reset, MFA, and external alert integrations are not implemented. Notification email preference is stored only; no email is sent.
- Activity logging is generated by current application endpoints; not every administrative operation has a transactional MongoDB guarantee across the change and its audit event.
- `npm install` reported dependency advisories: 2 critical issues for backend dependencies and 2 critical plus 1 moderate for frontend dependencies. They were not auto-fixed because forced transitive upgrades can introduce breaking changes; review with `npm audit` before deployment.

## Future enhancements

- Integrate cloud-provider inventory and metrics through a real `TelemetryProvider`.
- Add MongoDB-backed integration tests, preferably against an isolated test database.
- Add email delivery, MFA, password reset, and external alert routing.
- Add richer report scheduling and downloadable PDF output.
- Capture reviewed UI screenshots after configuring the demo database.

## Contributors

CloudPulse was implemented in the existing workspace by the project owner with assistance from Code0 during the approved development work item.
