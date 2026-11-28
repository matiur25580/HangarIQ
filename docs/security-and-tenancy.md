# Security and tenant isolation

## Authentication

- Passwords are hashed with bcryptjs (cost factor 12); plaintext passwords are never persisted.
- Access tokens are signed with the configured server secret and expire after 15 minutes by default.
- Refresh tokens are generated from cryptographically secure random bytes. Only SHA-256 token hashes are persisted.
- Refresh tokens are delivered in an HttpOnly, SameSite=Strict cookie scoped to `/api/v1/auth`; production cookies are Secure.
- Refresh rotation consumes the previous token. Reuse of a consumed token revokes active sessions in that token family.
- Authentication routes are rate limited. Login responses do not disclose whether an email address exists.
- Suspended accounts are rejected by access-token authentication and refresh.

## Tenant resolution

1. The API verifies the bearer access token and resolves the active user from MongoDB.
2. A protected tenant route requires `X-Organization-Id`.
3. The API validates the identifier and looks up an active membership for the authenticated user and selected organization.
4. The organization itself must also be active.
5. Only then is `req.tenant` attached with the organization ID and verified role.
6. Route-level authorization checks the verified role.

Never scope queries from an untrusted request body or a user-supplied organization field. Domain services in future milestones must use `req.tenant.organizationId` for every tenant-owned read/write.

## Roles

| Role | Intended access |
|---|---|
| owner | Full organization control |
| admin | Organization administration within granted capabilities |
| maintenance_manager | Maintenance planning and coordination |
| technician | Assigned maintenance execution |
| viewer | Read-only operational visibility |

The current member-onboarding endpoint allows owners/admins to add existing HangarIQ accounts as maintenance manager, technician or viewer. It does not permit self-assignment or assignment of owner/admin.

## Operational notes

- The development JWT secret is intentionally rejected in production mode. Configure a unique secret before deploying.
- Configure a single trusted frontend origin and serve the application over HTTPS in production.
- Refresh-cookie endpoints check the browser Origin header when it is present; SameSite cookie policy is an additional CSRF defense.
- Logout revokes the current refresh token. A short-lived access token already issued remains valid until its expiry.
- This project is a portfolio implementation and is not certified aviation maintenance software. It must not make or represent legally valid airworthiness decisions or maintenance releases.


## Aircraft registry controls (Milestone 3)

- Aircraft records are scoped by verified tenant middleware context.
- Registration mark and serial number are unique within each organization.
- Create/update/status changes require owner, admin or maintenance_manager role.
- Registration mark and serial number are immutable through the update endpoint.
- Lifecycle transitions are server-validated. Retired aircraft are terminal and their details are read-only.
- Every status change requires an operator reason and appends actor/time/reason history; an organization-scoped audit event is also written.
- The client cannot set initial status or supply an organization ID in the aircraft payload.
- Total flight hours are stored as Decimal128; flight cycles are bounded integers.

These controls track operator-entered fleet records. They do not validate maintenance evidence or establish airworthiness.
