# HangarIQ

**Enterprise Aviation Maintenance, Airworthiness & Fleet Reliability Intelligence Platform**

HangarIQ is a multi-tenant operations platform concept for airlines and Maintenance, Repair & Overhaul (MRO) organizations. It is designed to bring aircraft records, maintenance planning, defects, inspections, component traceability, workforce coordination and fleet reliability insights into one auditable workspace.

> **Important scope note:** HangarIQ is a portfolio software project using synthetic/demo data. It is not certified aviation maintenance software and does not issue legally valid airworthiness decisions or maintenance releases. All safety-critical decisions remain with appropriately authorized aviation professionals.

## Project status

Milestone 1 establishes the MERN TypeScript monorepo foundation. Domain workflows will be delivered incrementally in later milestones; features not yet implemented are not represented as complete.

## Planned capabilities

- Aircraft and fleet registry with lifecycle history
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
- **Database:** MongoDB with Mongoose (introduced with domain persistence milestones)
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
3. Aircraft and fleet registry
4. Maintenance planning, defects and work orders
5. Inventory, component traceability and genealogy
6. Inspections and technician workforce
7. Compliance evidence and controlled approvals
8. Advisory maintenance intelligence
9. Analytics, realtime updates and reporting
10. Security hardening, integration tests and deployment

## License

This project is currently provided without an open-source license. All rights remain with the repository owner unless a license is added.
