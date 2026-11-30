# HangarIQ delivery roadmap

| Milestone | Scope | Status |
|---|---|---|
| M1 | MERN TypeScript foundation, config, Docker, CI and quality tooling | Integrated on main |
| M2 | Secure authentication, refresh rotation, organizations, memberships, tenant context and RBAC | Integrated on main |
| M3 | Tenant-scoped aircraft registry, unique identifiers, utilization fields, lifecycle history and audit events | In progress on feat/milestone-3-aircraft-registry |
| M4 | Defect intake, inspections, maintenance planning and work orders | Planned |
| M5 | Inventory, serialized components, traceability and component genealogy | Planned |
| M6 | Technician qualifications, workforce planning and maintenance execution | Planned |
| M7 | Compliance evidence, controlled documents and approval workflow | Planned |
| M8 | Explainable maintenance reliability indicators and advisory intelligence | Planned |
| M9 | Fleet analytics, operational reporting and realtime collaboration | Planned |
| M10 | Security hardening, performance testing, deployment and release evidence | Planned |

## M3 acceptance

- Tenant-scoped create/read/update/list and summary APIs.
- Organization-local unique registration marks and serial numbers.
- Server-side search, filtering, sorting and bounded pagination.
- Role-guarded write endpoints and cross-tenant query isolation.
- Validated status transitions with mandatory reason and append-only audit history.
- Responsive organization-aware fleet registry.
- Schema/policy tests, CI typecheck/lint/test/build, and explicit aviation safety limitations.
