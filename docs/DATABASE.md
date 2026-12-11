# Database Design

All models use Mongoose timestamps. References use MongoDB ObjectIds. Demo sample documents are flagged; simulated telemetry uses `Metric.isSimulated`.

| Collection | Main fields and references | Indexes / notes |
|---|---|---|
| `User` | Name, unique lowercase email, bcrypt `passwordHash`, role, account status, token version, profile and notification preferences | Unique email; role index; password field excluded by default |
| `Team` | Name, description, member references and role snapshots | Unique team name; multikey member reference |
| `Infrastructure` | Unique resource ID, category, provider/region, environment, service reference, status, CPU/memory/storage utilization, tags | Unique resource ID; environment/status, text search, service reference |
| `Service` | Unique slug, description, owner user, service dependencies, environments, status, status history | Unique slug; text search; health-history time index |
| `Metric` | Optional resource/service reference, metric name/value/unit, recorded timestamp, simulated flag | Time-series lookup indexes by name, resource, and service |
| `Incident` | Title/description, severity/status, service, assignee, creator/resolver, resolution, timeline | Status/severity/time; assignee/service; text search |
| `ActivityLog` | Actor, constrained action, target type/ID, summary, metadata, demo marker | Time, action/time, actor, target |
| `Notification` | Recipient user, title/message/type, read timestamp, optional in-app link | Recipient/time and read state |
| `SystemSetting` | Unique setting key, value, updating user, demo marker | Unique key |

## Relationships

- A service may have one owner and multiple service dependencies.
- Infrastructure can optionally reference a service.
- Incidents may reference one service and one assigned user; creator and resolver references remain available for the audit trail.
- Metric samples can belong to infrastructure or a service and are required to have at least one target.
- Activity and notification records reference the actor/recipient without duplicating user profile data.
- Teams maintain membership references and role snapshots; live user details are populated when queried.

## Validation and retention

Schemas constrain enums, required fields, utilization ranges, IDs, and timestamps. API-level validation additionally checks referenced users/services and permissions. Metrics currently have no automatic TTL deletion; retention should be explicitly selected before enabling a production retention policy. The demo seeder uses stable record identities and refuses production mode.

The models are defined under `backend/src/models/`. This document describes the current implementation, not a future production migration plan.
