# LMS user management architecture review

**Fix model loading first, then centralize tenant and resource authorization.** The export provides a good separation between identity, affiliation, employment, and academic records, but the schema alone cannot guarantee runtime access checks.

## Scope

Static review of the user-management schemas and their academic boundary in the exported `models/` folder. This is not a line-by-line audit of unrelated models. Controllers, routes, migrations, and live indexes were not supplied. The diagram describes the recommended runtime flow, not verified behavior.

## User-management flow

```mermaid
flowchart TD
  A[Student onboarding or staff provisioning] --> B[Resolve verified Person identity]
  B --> C[Create or link User]
  C --> D[Activate TenantMembership]
  D --> E[Link Student profile when applicable]
  D --> F[Grant scoped StaffAccess if approved]
  F --> G[Record UserPosition separately]
  C --> H[Authenticate and check account status]
  H --> I{Requested portal}
  I -->|Platform admin| J[Check platform authority and MFA]
  J --> K[Issue PlatformSession]
  I -->|Student or staff| L[Check membership and portal eligibility]
  E --> L
  F --> L
  L --> M[Issue tenant-bound ActiveSession]
  M --> N[Authorize against target resource]
  G --> N
  O[Approved time-bounded Delegation] --> N
  K --> P[Evaluate platform policy separately]
  N --> Q{Allowed?}
  P --> Q
  Q -->|Yes| R[Perform scoped action and audit]
  Q -->|No| S[Deny and audit relevant decisions]
  T[Offboarding or credential change] --> U[Revoke affected access and sessions]
```

### How to read the flow

1. **Provision identity once.** A student who later teaches keeps the same person and account. Student records describe academic participation. Staff grants describe administrative authority. Neither should silently create the other.
2. **Authenticate, then choose context.** A password or SSO login proves account identity. It does not establish a tenant or portal. A tenant session binds the account, membership, tenant, and portal. Platform administration uses a different session and policy.
3. **Authorize each action.** Resolve the target record in the session tenant. Check current account and membership state. For students, check ownership and the relevant relationship, such as current registration for course content. For staff, evaluate the target organizational unit, active grants, explicit restrictions, and valid delegation. Record meaningful allow and deny decisions.
4. **Remove only the affected scope.** Ending a lecturer appointment need not remove student access. Inactivating a tenant membership should not disable other memberships. Account compromise may require global session revocation. Preserve academic records separately from access.

## Findings and recommended fixes

### 1. Person and User: startup and identity integrity

**Observed.** `PersonModel.js` imports `mongoose` but calls `new Schema(...)` for `addressSchema` without defining `Schema` in the exported file. A normal CommonJS import will throw `ReferenceError`. `Person` has globally unique email and `id_number` indexes. `User` has a unique `personId` index but does not require the field. Password hashes are excluded from default selections, while person records contain identity data and signatures.

**Fix.** Use `new mongoose.Schema(...)` or explicitly bind `Schema`. Add a CI smoke test that loads `models/index.js`. Decide whether a global identity is an explicit platform rule. Use verified login identifiers rather than assuming contact email proves two identity records are the same. Scope institutional identifiers by issuer/type where needed. Backfill or quarantine orphan users before requiring `personId` for human accounts. Define `User.status` as the authentication gate and document what `Person.status` means. Use explicit response projections for identity numbers, signatures, and credentials.

**Acceptance checks.** All models load in CI; one person can be student and lecturer without duplicate accounts; a contact-email match alone does not merge identities; ordinary profile responses exclude sensitive fields.

### 2. TenantMembership and Student: one affiliation authority

**Observed.** `TenantMembership` requires `tenantId` but not `userId`, allows an optional `studentId`, and uniquely indexes `(tenantId, userId)`. `Person.tenantIds` also represents affiliation. `StudentProgramEnrollment` and `StudentProgramPlacement` express academic state and pin policy versions, but academic status is not a universal portal permission.

**Fix.** Make membership the authority for tenant access. Treat `Person.tenantIds` as a derived lookup or migrate readers away from it. Require `userId` for interactive memberships. On linking a Student profile, verify that the User, Person, Student, and tenant agree. Use one effective-date convention, such as start inclusive and end exclusive. Define separate student capabilities for applicants, enrolled students, alumni, and withdrawn students. A student can lose course access while retaining document requests.

**Acceptance checks.** Cross-tenant or wrong-person links are rejected; concurrent onboarding creates one membership; expiry stops tenant access at the boundary without affecting another tenant.

### 3. StaffAccess, groups, permissions, and organizational scope

**Observed.** `StaffAccess` combines groups, direct grants, restrictions, and optional descendant expansion. Tenant and membership references are optional. The unique `(tenantId, membershipId, organizationUnitId)` index allows one current row per scope, including the null-unit scope. `Permission.isSensitivePermission` is metadata; it does not enforce a security check by itself.

**Fix.** Centralize evaluation in a default-deny service. Resolve the target unit from the resource rather than trusting a claimed unit alone. Treat null scope as explicit tenant-wide access only when intentionally granted. Check that the membership, unit, and tenant-owned groups belong to the same tenant, with explicit rules for shared platform groups. A reasonable default is to combine matching group and direct grants, then subtract matching restrictions. Define cross-scope precedence before implementing it; do not let a restriction tied to an unrelated unit affect another unit. Validate unit moves and hierarchy cycles. For sensitive operations, enforce any required approval or fresh MFA in the policy service. Retain grant history through immutable events or separate revisions if the current-row index is kept.

**Acceptance checks.** Cover sibling units, descendants, tenant-wide grants, moved units, overlapping restrictions, and a grantor attempting to assign authority outside their own scope.

### 4. UserPosition and Delegation: avoid two sources of delegated authority

**Observed.** `UserPosition` records dates, organization unit, and teaching/advising eligibility, plus delegation flags. `Delegation` separately records parties, source position, permissions, validity, and decisions. Its end date is optional.

**Fix.** Keep appointments separate from permissions. Make `Delegation` the source of truth and retire or derive the position flags after migrating existing readers. Require an end date for temporary delegation. At activation and use, check both parties, tenant, unit, and source appointment. Limit delegated powers to the delegator's current delegable rights and retain applicable restrictions. An empty permission list should confer no power. Disable chained delegation unless an explicit policy requires it. Log both the actor and the person represented.

**Acceptance checks.** Delegation expires correctly and loses effect when the source appointment or permission ends. Teaching eligibility alone does not authorize managing a specific course.

### 5. ActiveSession and PlatformSession: enforce revocation and context

**Observed.** Both schemas have unique session IDs, hidden refresh-token hashes, TTL expiry, security versions, and revocation metadata. Several identity and expiry fields are optional. `ActiveSession` documents portal and authentication method values in comments instead of enforcing enums.

**Fix.** Require user, session ID, and expiry; require tenant, membership, and a valid portal for tenant sessions. Validate session expiry in the application; TTL controls database cleanup, not access. Keep platform and tenant credentials separate. Rotate refresh credentials atomically, define concurrent refresh and replay handling, and check whether the session's account security version is current. Decide how quickly existing access credentials stop working after membership revocation or password change. Define and enforce that guarantee across API handlers.

**Acceptance checks.** Expired sessions are rejected even before TTL deletion. Platform credentials do not substitute for tenant credentials. Simultaneous refreshes behave predictably. Revoking one tenant membership does not invalidate unrelated tenants.

### 6. AuditLog: attributable decisions without secrets

**Observed.** The schema distinguishes platform and tenant scope and supports actor, represented user, delegation, session, and request correlation. `details` is free-form. Timestamps and indexes don't make entries immutable.

**Fix.** Standardize scoped event types for provisioning, grants, delegation, revocation, and authentication. Allowlist detail fields; do not log secrets, tokens, full identity numbers, or signature payloads. Separate audit read and write permissions. For sensitive committed actions, persist the event with the change or use a transactional outbox. Denials need a separate recording path. Define retention and access to platform events targeting a tenant.

**Acceptance checks.** A delegated action identifies both people. An authorization denial is traceable by request ID. A tenant administrator cannot see platform-only events merely because they target that tenant.

## Rollout order

1. Fix model registration. Inventory orphan references and verify actual indexes before applying new required-field or uniqueness constraints.
2. Agree on account lifecycle, membership authority, unit scope, permission precedence, and platform separation. Implement those rules once and test them through the API.
3. Deliver one complete student flow and one staff flow, including offboarding and a dual-role account. Add delegation, sensitive action checks, and audit guarantees before widening access.
4. Backfill existing data, reconcile old and new authorization results, and add strict validators only after resolving discrepancies.

To verify runtime behavior, review authentication routes, tenant-resolution middleware, user and membership provisioning, staff authorization, session refresh/revocation, and database migrations next.
