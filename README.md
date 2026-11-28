# HangarIQ

**Enterprise Aviation Maintenance, Airworthiness & Fleet Reliability Intelligence Platform**

HangarIQ is a multi-tenant operations platform concept for airlines and Maintenance, Repair & Overhaul (MRO) organizations. It is designed to bring aircraft records, maintenance planning, defects, inspections, component traceability, workforce coordination and fleet reliability insights into one auditable workspace.

> **Important scope note:** HangarIQ is a portfolio software project using synthetic/demo data. It is not certified aviation maintenance software and does not issue legally valid airworthiness decisions or maintenance releases. All safety-critical decisions remain with appropriately authorized aviation professionals.

## Project status

Milestone 1 establishes the MERN TypeScript monorepo foundation. Milestone 2 adds account authentication, rotating refresh sessions, organization membership, tenant context enforcement and role-based access controls. Milestone 3 adds a tenant-scoped aircraft registry, utilization fields, status lifecycle and audit history. Maintenance work orders, defect workflows and airworthiness evidence remain future milestones.

## Planned capabilities

- Aircraft and fleet registry with lifecycle history (M3 in progress on feature branch)
- Scheduled and corrective maintenance planning and work orders
- Defect reporting, inspections and evidence tracking
- Serialized component and parts traceability
- Technician qualifications and workload coordination
- Controlled technical documents and compliance evidence
- Explainable, advisory reliability analytics
- Tenant-scoped access control, audit trails and reporting

## Technology

- **Frontend:** React, TypeScript, Vite
- **Backend:** Node.js, Express, TypeScript
- **Database:** MongoDB with Mongoose
- **Quality:** ESLint, Prettier, Vitest, Supertest
- **Infrastructure:** Docker, Docker Compose, GitHub Actions

## Repository structure

```text
apps/
  api/       Express + TypeScript API
  web/       React + TypeScript frontend
```

## Getting started

### Prerequisites

- Node.js 20+
- npm 10+
- Docker Desktop (optional, for containerized development)

### Install

```bash
npm install
cp apps/api/.env.example apps/api/.env
```

### Run locally

```bash
npm run dev
```

- Web app: http://localhost:5173
- API health: http://localhost:4000/api/v1/health

### Run checks

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

### Run with Docker

```bash
docker compose up --build
```

## Authentication and organization API

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/v1/auth/register` | Create an account and start a session |
| POST | `/api/v1/auth/login` | Authenticate with email and password |
| POST | `/api/v1/auth/refresh` | Rotate the HttpOnly refresh cookie and issue a short-lived access token |
| POST | `/api/v1/auth/logout` | Revoke the current refresh session |
| GET | `/api/v1/auth/me` | Return the authenticated account |
| POST | `/api/v1/organizations` | Create an organization; creator becomes owner |
| GET | `/api/v1/organizations` | List organizations the current user belongs to |
| GET | `/api/v1/organizations/current` | Resolve the selected tenant using `X-Organization-Id` |
| GET | `/api/v1/organizations/current/members` | List tenant members (owner/admin) |
| POST | `/api/v1/organizations/current/members` | Add an existing account with a limited role (owner/admin) |
| GET | `/api/v1/aircraft` | Search/filter/paginate tenant-scoped aircraft |
| POST | `/api/v1/aircraft` | Register an aircraft (owner/admin/maintenance manager) |
| GET | `/api/v1/aircraft/summary` | Read organization fleet status counts |
| PATCH | `/api/v1/aircraft/:id` | Update editable aircraft metadata |
| PATCH | `/api/v1/aircraft/:id/status` | Apply a validated lifecycle transition with a reason |

Protected tenant endpoints must include a valid bearer access token and `X-Organization-Id`. The server verifies an active membership and active organization before attaching tenant context; request body organization IDs are never used as authorization evidence. Roles are `owner`, `admin`, `maintenance_manager`, `technician`, and `viewer`.

Access tokens are short-lived and held in frontend memory. Refresh tokens are random, hashed before persistence, stored in an HttpOnly/SameSite cookie, rotated on use, and tracked by session family for reuse detection. Set a unique `JWT_ACCESS_SECRET` of at least 32 characters before production deployment. Use HTTPS in production.

## Engineering principles

1. Tenant identity must be derived from verified server-side authentication, never trusted from request payloads.
2. Every domain read and write must enforce tenant scope and explicit authorization.
3. Safety-critical workflows must be traceable, versioned and human-approved.
4. AI outputs are advisory, explainable and subject to qualified human review.
5. Audit history must be append-only once audit functionality is introduced.
6. Synthetic data only; do not upload confidential airline, passenger or aircraft records.

## Roadmap

1. Enterprise foundation and developer experience
2. Authentication, organizations, multi-tenancy and RBAC
3. Aircraft and fleet registry (implemented on feat/milestone-3-aircraft-registry)
4. Maintenance planning, defects and work orders
5. Inventory, component traceability and genealogy
6. Inspections and technician workforce
7. Compliance evidence and controlled approvals
8. Advisory maintenance intelligence
9. Analytics, realtime updates and reporting
10. Security hardening, integration tests and deployment

## License

This project is currently provided without an open-source license. All rights remain with the repository owner unless a license is added.
