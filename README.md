# HangarIQ

**Enterprise Aviation Maintenance, Airworthiness & Fleet Reliability Intelligence Platform**

HangarIQ is a multi-tenant operations platform for airlines and Maintenance, Repair & Overhaul (MRO) organizations. Its product direction brings aircraft records, maintenance planning, defects, inspections, component traceability, workforce coordination, and fleet reliability insights into one auditable workspace.

> **Aviation safety boundary:** HangarIQ is a portfolio software project using synthetic/demo data. It is not certified aviation maintenance software and does not issue legally valid airworthiness decisions, maintenance releases, or permission-to-fly determinations. All safety-critical decisions remain with appropriately authorized aviation professionals.

## Project status

As of November 29, 2026:

- **Milestone 1 — MERN TypeScript foundation:** integrated into `main`.
- **Milestone 2 — Enterprise authentication and multi-tenancy:** integrated into `main` through merged PR #1.
- **Milestone 3 — Tenant-scoped aircraft registry:** under development in open draft PR #2. It is not yet part of `main`.
- Maintenance work orders, defect workflows, component inventory, inspections, workforce scheduling, and reliability analytics remain future milestones.

This README separates capabilities available on the default branch from proposed work and future product concepts.

## Product vision

Aviation maintenance operations depend on accurate aircraft records, controlled maintenance history, serialized components, qualified personnel, inspection evidence, and accountable release processes. HangarIQ aims to help organizations coordinate this information while preserving tenant isolation, traceability, and human authority.

**Intended users**
- Airline and MRO fleet administrators
- Maintenance managers and planners
- Licensed aircraft maintenance engineers and technicians
- Technical records and compliance teams
- Reliability and engineering analysts
- Enterprise administrators governing organization access

These are target personas; not every role-specific workflow is implemented.

## Dashboard concept gallery

The 12 original SVGs below are **illustrative product mockups**, not screenshots of a deployed application. All sample aircraft registrations, serial numbers, counters, statuses, charts, and percentages are synthetic. Several views represent future roadmap capabilities and are not implemented on `main`. No real airline, aircraft, passenger, maintenance, or regulatory data is shown.

### 01. Fleet Operations Command Center

Portfolio-level concept for reviewing aircraft records, utilization, lifecycle status, and operator review queues.

<img src="docs/readme-dashboard/01-fleet-operations-command-center.svg" alt="Illustrative HangarIQ fleet operations command center" width="100%" />

### 02. Aircraft Registry & Profile

Concept for the tenant-scoped aircraft registry being developed in open M3 PR #2.

<img src="docs/readme-dashboard/02-aircraft-registry-and-profile.svg" alt="Illustrative HangarIQ aircraft registry and profile" width="100%" />

### 03. Aircraft Lifecycle & Status

Illustrative lifecycle view for operator-entered statuses. Operational status is not an airworthiness determination.

<img src="docs/readme-dashboard/03-aircraft-lifecycle-and-status.svg" alt="Illustrative HangarIQ aircraft lifecycle and status" width="100%" />

### 04. Flight Utilization Monitor

Future flight-hour and flight-cycle tracking concept; no flight-data feed is connected.

<img src="docs/readme-dashboard/04-flight-utilization-monitor.svg" alt="Illustrative HangarIQ flight utilization monitor" width="100%" />

### 05. Maintenance Planning Workbench

Roadmap concept for scheduled/corrective maintenance planning and work-order coordination.

<img src="docs/readme-dashboard/05-maintenance-planning-workbench.svg" alt="Illustrative HangarIQ maintenance planning workbench" width="100%" />

### 06. Defect & Technical Log

Proposed defect intake and technical-log evidence workflow with qualified human disposition.

<img src="docs/readme-dashboard/06-defect-and-technical-log.svg" alt="Illustrative HangarIQ defect and technical log" width="100%" />

### 07. Component Traceability Ledger

Future serialized component history and aircraft-to-component relationship concept.

<img src="docs/readme-dashboard/07-component-traceability-ledger.svg" alt="Illustrative HangarIQ component traceability ledger" width="100%" />

### 08. Inspection & Evidence Review

Proposed inspection checklist and evidence review workspace; no airworthiness sign-off is issued.

<img src="docs/readme-dashboard/08-inspection-and-evidence-review.svg" alt="Illustrative HangarIQ inspection and evidence review" width="100%" />

### 09. Technician Workforce & Qualifications

Roadmap concept for technician assignment, qualification scope, and currency visibility.

<img src="docs/readme-dashboard/09-technician-workforce-and-qualifications.svg" alt="Illustrative HangarIQ technician workforce and qualifications" width="100%" />

### 10. Parts Inventory & Material Control

Future parts inventory and serialized material traceability concept.

<img src="docs/readme-dashboard/10-parts-inventory-and-material-control.svg" alt="Illustrative HangarIQ parts inventory and material control" width="100%" />

### 11. Reliability & Maintenance Intelligence

Future explainable advisory analytics concept; no predictive model or automated maintenance decision is claimed.

<img src="docs/readme-dashboard/11-reliability-and-maintenance-intelligence.svg" alt="Illustrative HangarIQ reliability and maintenance intelligence" width="100%" />

### 12. Airworthiness Governance & Audit

Concept for evidence provenance, access governance, and traceable administrative actions.

<img src="docs/readme-dashboard/12-airworthiness-governance-and-audit.svg" alt="Illustrative HangarIQ airworthiness governance and audit" width="100%" />

## Implemented capabilities on `main`

### Enterprise foundation (M1)

- npm workspaces with separate API and web applications
- TypeScript monorepo structure
- Express API and React/Vite frontend
- MongoDB connectivity through Mongoose
- Environment validation and centralized error handling
- Health and readiness endpoints
- Helmet, configured CORS, compression, JSON body-size limits, and authentication rate limiting
- Dockerfiles and Docker Compose for local development
- ESLint, Prettier, Vitest, Supertest, TypeScript checks, and GitHub Actions CI

### Authentication and tenant access (M2)

- Account registration and login using bcryptjs password hashing (cost factor 12)
- Short-lived signed access tokens (15 minutes by default)
- Cryptographically random refresh tokens; only SHA-256 token hashes are persisted
- HttpOnly, SameSite=Strict refresh cookie; Secure in production
- Refresh-token rotation, token-family tracking, and reuse detection/revocation
- Logout revocation and authenticated current-user endpoint
- Organization creation and membership listing
- Organization context resolved from `X-Organization-Id` only after verifying active membership and active organization
- Role-based authorization for `owner`, `admin`, `maintenance_manager`, `technician`, and `viewer`
- Server-side tenant context; client-supplied organization IDs are never accepted as authorization proof

### API endpoints on main

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/v1` | API name and version |
| GET | `/api/v1/health` | Health endpoint |
| GET | `/api/v1/health/ready` | Readiness including database connectivity |
| POST | `/api/v1/auth/register` | Create account and start session |
| POST | `/api/v1/auth/login` | Authenticate with email and password |
| POST | `/api/v1/auth/refresh` | Rotate refresh cookie and issue access token |
| POST | `/api/v1/auth/logout` | Revoke current refresh session |
| GET | `/api/v1/auth/me` | Return authenticated account |
| POST | `/api/v1/organizations` | Create organization; creator becomes owner |
| GET | `/api/v1/organizations` | List organizations for current user |
| GET | `/api/v1/organizations/current` | Resolve selected tenant |
| GET | `/api/v1/organizations/current/members` | List members (owner/admin) |
| POST | `/api/v1/organizations/current/members` | Add an existing account with a limited role (owner/admin) |

Protected tenant routes require a valid bearer access token and `X-Organization-Id`. The API validates organization membership and status before attaching tenant context.

## Milestone delivery status

| Milestone | Scope | Status |
| --- | --- | --- |
| M1 — Enterprise foundation | MERN TypeScript monorepo, API/web, MongoDB, Docker, CI and quality tooling | Integrated on `main` |
| M2 — Identity & multi-tenancy | Authentication, refresh rotation, organizations, memberships, tenant middleware and RBAC | Integrated on `main` via [merged PR #1](https://github.com/matiur25580/HangarIQ/pull/1) |
| M3 — Aircraft fleet registry | Tenant-scoped aircraft records, utilization, lifecycle, audit events and registry UI | [Open draft PR #2](https://github.com/matiur25580/HangarIQ/pull/2); not merged |
| M4 — Maintenance execution | Defects, inspections, planning and work orders | Planned |
| M5 — Inventory & component traceability | Serialized parts, installation/removal history and genealogy | Planned |
| M6 — Technician workforce | Qualifications, assignments and maintenance execution | Planned |
| M7 — Compliance evidence | Controlled technical documents, evidence and approvals | Planned |
| M8 — Advisory reliability intelligence | Explainable indicators and human-reviewed insights | Planned |
| M9 — Analytics & collaboration | Fleet analytics, reporting and realtime updates | Planned |
| M10 — Production hardening | Security, performance, integration testing and deployment evidence | Planned |

### M3 proposal — Aircraft registry (open draft PR #2)

The current draft proposes:
- Tenant-scoped aircraft create, read, update, list, and summary APIs
- Organization-local unique registration marks and serial numbers
- Manufacturer, model, category, manufacture year, operator, and base-airport metadata
- Decimal128 flight hours and bounded flight cycles
- Search, status/category filtering, allow-listed sorting, and bounded pagination
- Write permissions for owner, admin, and maintenance_manager
- Explicit lifecycle: active, grounded, in maintenance, and retired (terminal)
- Mandatory reason, actor, timestamp, and status history for lifecycle transitions
- Conditional status updates to prevent concurrent lifecycle overwrites
- Prevention of accidental decreases in recorded flight hours and cycles
- Organization-aware fleet registry UI and policy/schema tests

M3 is not merged into `main`. Its operational statuses are recordkeeping controls only. They do not validate logbooks, Airworthiness Directives, Service Bulletins, component life limits, inspection evidence, or authorize return to service.

## Product roadmap

After the aircraft registry is integrated and validated, the intended roadmap is:

1. Defect intake, technical logs, inspections, and work orders
2. Serialized component inventory, installation/removal records, and genealogy
3. Technician qualifications, workforce planning, and task execution
4. Controlled maintenance documents, evidence references, and approval workflows
5. Explainable reliability indicators with model/version provenance and human review
6. Fleet analytics, operational reporting, and realtime collaboration
7. Carefully governed external integrations and production hardening

Predictive maintenance, AI-generated recommendations, automatic maintenance decisions, digital logbook validation, regulatory compliance certification, and airworthiness release are not delivered capabilities.

## Technology stack

Verified from the default branch manifests:

| Layer | Technology |
| --- | --- |
| Language | TypeScript |
| Frontend | React 18, Vite 6 |
| Backend | Node.js 20+, Express 4 |
| Database | MongoDB 7 (Docker image), Mongoose 8 |
| Validation | Zod 3 |
| Authentication | bcryptjs, JWT, HttpOnly refresh cookies |
| Security | Helmet, CORS, express-rate-limit |
| Testing | Vitest, Supertest |
| Tooling | npm workspaces, ESLint 9, Prettier 3 |
| Infrastructure | Docker, Docker Compose |
| CI | GitHub Actions |

## Local development

### Prerequisites

- Node.js 20 or newer
- npm 10 or newer
- MongoDB 7, or Docker Desktop / Docker Engine

### Install and configure

```bash
git clone https://github.com/matiur25580/HangarIQ.git
cd HangarIQ
npm install
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
```

Configure the API environment in `apps/api/.env`:

| Variable | Purpose | Example/default |
| --- | --- | --- |
| `NODE_ENV` | Runtime mode | `development` |
| `PORT` | API port | `4000` |
| `CORS_ORIGIN` | Trusted frontend origin | `http://localhost:5173` |
| `LOG_LEVEL` | Log verbosity | `info` |
| `MONGODB_URI` | MongoDB connection | `mongodb://localhost:27017/hangariq` |
| `JWT_ACCESS_SECRET` | Access-token signing secret | Replace with a unique random secret of at least 32 characters |
| `ACCESS_TOKEN_TTL` | Access-token lifetime | `15m` |
| `REFRESH_TOKEN_TTL_DAYS` | Refresh-session lifetime | `7` |

The web environment uses `VITE_API_BASE_URL=http://localhost:4000/api/v1`.

Never commit real secrets or production credentials. The development JWT secret is rejected in production mode.

### Run locally

Start MongoDB, then run:

```bash
npm run dev
```

- Web application: `http://localhost:5173`
- API: `http://localhost:4000`
- API health: `http://localhost:4000/api/v1/health`
- API readiness: `http://localhost:4000/api/v1/health/ready`

### Run with Docker

After creating `apps/api/.env`:

```bash
docker compose up --build
```

The Compose configuration exposes web on port `5173`, API on `4000`, and MongoDB on `27017`.

## Quality checks

```bash
npm run typecheck
npm run lint
npm test
npm run build
npm run format:check
```

GitHub Actions CI runs typecheck, lint, API/web tests, and production builds on supported pushes and pull requests. Always inspect the check runs for the exact commit before relying on a CI result.

## Security and engineering principles

1. Derive tenant identity from verified server-side authentication and membership.
2. Scope every tenant-owned read and write by the verified organization context.
3. Use explicit role checks for privileged actions.
4. Keep refresh tokens hashed at rest, rotate on use, and detect reuse.
5. Keep maintenance history, inspection evidence, and administrative actions traceable as domain modules are introduced.
6. Require qualified human review for safety-critical findings and maintenance decisions.
7. Use synthetic data only; do not upload confidential airline, passenger, or aircraft records.
8. Do not treat a registry status as airworthiness or a maintenance release.

See [Security & Tenancy](docs/security-and-tenancy.md) and [Aircraft Registry](docs/AIRCRAFT_REGISTRY.md) (M3 design notes on its feature branch).

## Contributing

Milestones are developed through pull requests. M1 and M2 are integrated on `main`; M3 is currently an open draft PR and should be reviewed/merged before later maintenance-domain milestones depend on the aircraft registry. Keep implementation claims aligned with merged code and verified CI.

## License

This project currently has no open-source license. All rights remain with the repository owner unless a license is added.
