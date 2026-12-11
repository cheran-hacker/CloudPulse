# Testing Report

## Automated checks executed

| Command | Result |
|---|---|
| `cd backend && npm test` | Passed: 21 tests |
| `cd frontend && npm test` | Passed: 8 tests |
| `cd frontend && npm run build` | Passed: Vite production build; generated chart chunks remain below 500 kB |
| `cd backend && npm run start` | Started successfully and logged `CloudPulse API listening on http://localhost:5000` |
| `curl http://localhost:5000/api/health` | Returned HTTP success with `status: healthy` and `database: connected` |
| `cd backend && npm run seed` | Completed against the approved development database; logged `CloudPulse demo records are ready` |

## Approved plan verification checklist

- **Passed:** `cd backend && npm test`, `cd backend && npm run start`, `cd frontend && npm run build`, and `curl http://localhost:5000/api/health`.
- **Passed with the project's configured test command:** `cd frontend && npm test` (8 tests).
- **Skipped as written in the plan:** `cd frontend && npm test -- --runInBand`. The frontend check was run without that additional argument; no result is claimed for the exact planned command.

Coverage includes model validation/defaults, authentication and role guards, Viewer restrictions, engineer incident assignment rules, incident state transitions, mass-assignment rejection, simulated telemetry contract/ranges, monitoring UI disclosure, protected UI routes, and module screen rendering.

## Not verified

- The API health check confirmed a local MongoDB connection and the demo seeder completed, but end-to-end CRUD, analytics aggregation/CSV, account management, notification persistence, and incident-to-activity persistence tests were not run.
- No live AWS/Azure/Google Cloud provider was connected; telemetry is intentionally simulated.
- Vercel, Render, and Atlas deployment were documented but not deployed.
- Screenshots and manual mobile-device checks were not captured.
- Dependency audit warnings were emitted during installation (2 critical backend; 2 critical and 1 moderate frontend); no forced upgrades were run.

## Manual checks before production

1. Sign in with each demo role and verify Admin writes, Engineer assigned-incident writes, and Viewer restrictions.
2. Create resource/service/incident records; verify linked references, timeline and activity log events.
3. Resolve incidents and verify analytics aggregates and CSV download.
4. Check browser layouts at desktop, tablet, and mobile widths.
5. Configure Atlas, Render secrets, Vercel API URL, and production CORS origins; then verify the health check returns HTTP 200 and reports MongoDB connected.
