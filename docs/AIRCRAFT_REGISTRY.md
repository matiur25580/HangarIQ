# Aircraft registry — Milestone 3

## Data captured

- Registration mark and serial number (organization-local unique identifiers).
- Manufacturer, model, aircraft category and manufacture year.
- Optional base airport code and operator name.
- Total flight hours (Decimal128) and flight cycles (bounded integer).
- Optional last/next inspection timestamps as operator-maintained metadata.
- Operational status, notes and actor-attributed status history.

## API

All routes require an access token and a verified organization membership context.

- GET /api/v1/aircraft — server-side search, status/category filters, sorting and bounded pagination.
- GET /api/v1/aircraft/summary — fleet counts by lifecycle status.
- POST /api/v1/aircraft — register an aircraft; server assigns initial active status.
- GET /api/v1/aircraft/:aircraftId — read one aircraft in the active tenant.
- PATCH /api/v1/aircraft/:aircraftId — update editable metadata; registration and serial identifiers are immutable.
- PATCH /api/v1/aircraft/:aircraftId/status — validated transition with mandatory reason.

Write permissions: owner, admin and maintenance_manager. Other active organization roles are read-only.

## Lifecycle

- active → grounded, in_maintenance, retired
- grounded → active, in_maintenance, retired
- in_maintenance → active, grounded, retired
- retired → terminal

Status changes use a conditional update against the prior status to prevent silent concurrent overwrites. Each transition appends actor, timestamp, previous status, target status and reason, plus an organization-scoped audit event.

## Data integrity

- Registration mark and serial number have compound unique indexes scoped by organization.
- Tenant ID is derived from verified middleware context; client body tenant IDs are not accepted.
- Search text is escaped before regex use.
- List page size is capped at 100 and sort fields are allow-listed.
- Flight hours use Decimal128 rather than binary floating point.
- Retired records are read-only.

## Safety boundary

The status labels are operational tracking states only. The system does not validate technical logbooks, service bulletins, airworthiness directives, inspection evidence, component life limits or maintenance release approvals. Active is not a certification or permission to fly. No maintenance action or release is automatically issued. Use synthetic/demo data only.
