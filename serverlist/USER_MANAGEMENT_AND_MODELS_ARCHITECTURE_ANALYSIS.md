# Code Models Deep Dive, User Management Flows, Shortcomings & Improvement Blueprint

> **Scope:** Complete architectural, schema, and runtime analysis of all **55 exported Mongoose models** in [models/index.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/index.js), supporting services (`ImportCatalog`, `ImportExecutor`), controllers (`OrganizationController`, `ProductController`), and test suites (`tests/`), with an end-to-end deep dive into **User Management**, **Mermaid flow diagrams**, **identified shortcomings (bugs, schema flaws, security & RBAC gaps)**, and **actionable improvement designs**.

---

## Table of Contents

1. [Executive Summary & System State](#1-executive-summary--system-state)
2. [Complete Code Models Inventory & Deep Analysis (All 55 Models)](#2-complete-code-models-inventory--deep-analysis-all-55-models)
   - [2.1 Human Identity, Account & Multi-Tenancy Core (6 Models)](#21-human-identity-account--multi-tenancy-core-6-models)
   - [2.2 RBAC, Staff Appointments & Delegation (6 Models)](#22-rbac-staff-appointments--delegation-6-models)
   - [2.3 Sessions, Network Security, Audit, Integrations & Notifications (6 Models)](#23-sessions-network-security-audit-integrations--notifications-6-models)
   - [2.4 Student Identity, Identifiers & Academic Lifecycle (12 Models)](#24-student-identity-identifiers--academic-lifecycle-12-models)
   - [2.5 Academic Catalog, Calendar, Curricula & Policies (10 Models)](#25-academic-catalog-calendar-curricula--policies-10-models)
   - [2.6 Dynamic Forms, Workflows & Registration Campaigns (6 Models)](#26-dynamic-forms-workflows--registration-campaigns-6-models)
   - [2.7 Document Issuance, Letterheads & CMS (4 Models)](#27-document-issuance-letterheads--cms-4-models)
   - [2.8 Bulk Import Pipeline & Sample API Model (5 Models)](#28-bulk-import-pipeline--sample-api-model-5-models)
3. [User Management Flow Diagrams & Detailed Explanations](#3-user-management-flow-diagrams--detailed-explanations)
   - [3.1 Entity-Relationship Architecture (`erDiagram`)](#31-entity-relationship-architecture)
   - [3.2 User Onboarding, Dual-Role & Import Provisioning Flow](#32-user-onboarding-dual-role--import-provisioning-flow)
   - [3.3 Authentication, Session Lifecycle & Portal Context Flow](#33-authentication-session-lifecycle--portal-context-flow)
   - [3.4 Authorization & Effective Permission Resolution Flow](#34-authorization--effective-permission-resolution-flow)
   - [3.5 Position Delegation & Temporary Coverage Flow](#35-position-delegation--temporary-coverage-flow)
4. [Shortcomings Analysis (Bugs, Schema Flaws & Architectural Gaps)](#4-shortcomings-analysis-bugs-schema-flaws--architectural-gaps)
   - [4.1 Critical Runtime & Compile-Time Bugs](#41-critical-runtime--compile-time-bugs)
   - [4.2 User Management, Authentication & RBAC Shortcomings](#42-user-management-authentication--rbac-shortcomings)
   - [4.3 Schema, Indexing & Data Integrity Shortcomings](#43-schema-indexing--data-integrity-shortcomings)
   - [4.4 Operational, Security & Audit Shortcomings](#44-operational-security--audit-shortcomings)
5. [Detailed Improvement Proposals & Implementation Blueprint](#5-detailed-improvement-proposals--implementation-blueprint)
   - [5.1 Immediate Bug Fixes (Broken Models, Indexes, Controllers & Tests)](#51-immediate-bug-fixes-broken-models-indexes-controllers--tests)
   - [5.2 Authentication, Token Recovery, MFA & SSO Architecture](#52-authentication-token-recovery-mfa--sso-architecture)
   - [5.3 Multi-Tenant RBAC, Scoped Groups & Hierarchical Unit Resolution](#53-multi-tenant-rbac-scoped-groups--hierarchical-unit-resolution)
   - [5.4 Unified & Auditable Delegation Engine](#54-unified--auditable-delegation-engine)
   - [5.5 Schema Hardening, Safe Partial Indexes & Immutability Guards](#55-schema-hardening-safe-partial-indexes--immutability-guards)
   - [5.6 Unified Session, CIDR IP Policy & Append-Only Audit Pipeline](#56-unified-session-cidr-ip-policy--append-only-audit-pipeline)
   - [5.7 Prioritized Remediation Roadmap](#57-prioritized-remediation-roadmap)

---

## 1. Executive Summary & System State

This repository (`serverlist`) is the backend schema and initial service foundation for a **multi-tenant university Learning & Institutional Management System (LIMS/LMS)** built on **Node.js + Express 5 + Mongoose 8 (MongoDB)**.

### Current Implementation Snapshot
- **Models (`models/index.js`)**: Exports **55** Mongoose models (`ProductModel` + 54 LMS/LIMS domain models). Note that [tests/model-design.test.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/tests/model-design.test.js#L103) asserts `54`, which conflicts with the 55 keys currently exported in `models/index.js`.
- **Services (`services/`)**: Only `importCatalogService.js` and `importExecutorService.js` are implemented.
- **Controllers & Routes (`controllers/`, `routes/`)**:
  - `ProductController.js` + `productRoutes.js` (unauthenticated sample CRUD mounted in `server.js`).
  - `OrganizationController.js` (unfinished, unmounted draft with multiple runtime syntax/reference bugs).
  - **No** authentication, session, user, tenant membership, RBAC, delegation, workflow, or academic controllers/middlewares/routes exist yet.
- **Documentation & Roadmap (`models/README.md`, `models/IMPLEMENTATION_PLAN.md`, `models/designs/*`)**: Foundation schema Batches 1–3 are implemented at the schema level; Batches 4–13 (admissions, advising, term/course registration, timetables, e-learning, assessments, grading, transcripts, fees, housing) remain planned.

### Core Design Philosophy of User Management
The system separates a human being from their login account, university memberships, student profiles, staff appointments, and authorization grants:
1. **`PersonModel`** = the physical human being (demographic & contact identity, shared across universities via `tenantIds[]`).
2. **`UserModel`** = the single login credential record (`personId`, `passwordHash`, `isSuperAdmin`, `securityVersion`), intentionally **without** `tenantIds` or permissions.
3. **`TenantMembershipModel`** = links a `UserModel` to a specific `OrganizationModel` (`tenantId`) and optionally to a `StudentModel`.
4. **`UserPositionModel`** = links a `PersonModel` (not `UserModel`) to an `OrganizationUnitModel` as an HR/academic appointment (can exist before a `UserModel` account is created).
5. **`StaffAccessModel`** = attaches authorization (`group[]`, `addPrms[]`, `restrictedPrms[]`) to a `TenantMembershipModel` scoped to an `OrganizationUnitModel`.

While conceptually strong, the implementation currently suffers from **critical runtime bugs** (e.g., `PersonModel.js` fails to load due to an undefined `Schema` identifier, `StudyModeModel` and `StudentEnrollmentGroupModel` define unique indexes on non-existent `code` fields), **multi-tenant RBAC isolation flaws** (`GroupModel` is global with no `tenantId`), **unlinked dual delegation mechanisms**, and **missing authentication/token/MFA persistence**.

---

## 2. Complete Code Models Inventory & Deep Analysis (All 55 Models)

> **Conventions Observed Across Models:**
> - Multilingual fields use `utils/Language/multilingual.js` (`en` English and `am` Amharic), via `multilingualRequired`, `multilingualOptional`, or `multilingual`.
> - Boolean-like flags frequently use `"yes" | "no"` string enums rather than native `Boolean`.
> - `updatedBy` is intentionally omitted across all schemas in favor of `AuditLogModel` (`timestamps: true` provides `createdAt`/`updatedAt`).
> - Most schemas enable `optimisticConcurrency: true` (`__v` version checking on `.save()`), except `GroupModel`, `PermissionModel`, `PermissionCategoryModel`, and `DelegationModel`.

---

### 2.1 Human Identity, Account & Multi-Tenancy Core (6 Models)

| Model | File Path | Primary Responsibility | Key Unique Indexes |
| :--- | :--- | :--- | :--- |
| `PersonModel` | [PersonModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/Person/PersonModel.js) | Physical person identity, contacts, signature, tenant visibility | `email`, `id_number` (global unique) |
| `UserModel` | [UserModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/User/UserModel.js) | Authentication account, lockout, password state, `isSuperAdmin` | `personId` |
| `OrganizationModel` | [OrganizationModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/Organization/OrganizationModel.js) | Tenant root (university/branch) | `(name.en, name.am)` |
| `OrganizationUnitTypeModel` | [OrganizationUnitTypeModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/OrganizationUnitType/OrganizationUnitTypeModel.js) | Taxonomy of units (Campus, College, Dept, Office) | `(tenantId, name.en)`, `(tenantId, name.am)` |
| `OrganizationUnitModel` | [OrganizationUnitModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/OrganizationUnit/OrganizationUnitModel.js) | Hierarchical tree of internal units | `(tenantId, parentId, name.en)` |
| `TenantMembershipModel` | [TenantMembershipModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/TenantMembership/TenantMembershipModel.js) | Links `UserModel` to `OrganizationModel` + optional `StudentModel` | `(tenantId, userId)` |

#### Deep Dive Details
1. **`PersonModel` ([PersonModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/Person/PersonModel.js))**
   - **Fields:** `tenantIds` (`[ObjectId -> OrganizationModel]`), `id_number` (`String`, required), `name` (`multilingualRequired`), `namewithTitle` (`multilingualOptional`), `phoneNumbers` (`String`, required, singular despite plural name), `email` (`String`, lowercase, required), `gender` (`enum: ["male", "female"]`, required), `dateOfBirth` (`Date`, required), `address` (embedded `addressSchema` with `_id: false`: `region`, `zone`, `woreda`, `kebele`, `city`, `details`), `profilePictureAssetId` (`String`), `signature` (`String` Base64 data URL), `status` (`enum: ["active", "inactive"]`, default `"active"`), `createdBy`.
   - **Indexes:** 9 indexes covering unique `email`, unique `id_number`, `phoneNumbers`, bilingual name searches (`name.en`, `name.am`), and `tenantIds` multikey compound lookups (`tenantIds + name.en`, `tenantIds + name.am`, `tenantIds + email`, `tenantIds + phoneNumbers`).
   - **Critical Bug:** Line 8 calls `new Schema(...)` without importing/destructing `Schema` from `mongoose`.

2. **`UserModel` ([UserModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/User/UserModel.js))**
   - **Fields:** `personId` (`ObjectId -> PersonModel`), `passwordHash` (`String`, `select: false`), `status` (`"active" | "inactive"`, default `"active"`), `isSuperAdmin` (`"yes" | "no"`, default `"no"`), `hasChangedPwd` (`"yes" | "no"`, default `"no"`), `failedLoginAttempts` (`Number`, default `0`), `lockoutUntil` (`Date`), `lastLoginAt` (`Date`), `passwordChangedAt` (`Date`), `securityVersion` (`Number`, default `0`), `createdBy`.
   - **Design Role:** Strictly one `UserModel` per `PersonModel` (`user_person_unique`). `securityVersion` allows O(1) global session invalidation across all `ActiveSession` and `PlatformSession` documents.

3. **`OrganizationModel` ([OrganizationModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/Organization/OrganizationModel.js))**
   - **Fields:** `name` (`multilingualRequired`), `description` (`multilingualOptional`), `isBranch` (`"yes" | "no"`, default `"no"`), `parentOrg` (`ObjectId -> OrganizationModel`, conditionally required when `isBranch === "yes"`), `status` (`"active" | "inactive"`), `createdBy` (required).
   - **Note:** `parentOrg` models organizational hierarchy/branches, **not** automatic cross-tenant access inheritance.

4. **`OrganizationUnitTypeModel` ([OrganizationUnitTypeModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/OrganizationUnitType/OrganizationUnitTypeModel.js))**
   - **Fields:** `tenantId` (required), `name` (`multilingualRequired`), `description` (`multilingualOptional`), `allowedParentTypeIds` (`[ObjectId -> OrganizationUnitTypeModel]`), `status` (`"active" | "inactive"`), `createdBy` (required).
   - **Design Role:** Enforces allowed structural nesting rules (e.g., a Department can sit under a College, not under a Section) at the controller layer.

5. **`OrganizationUnitModel` ([OrganizationUnitModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/OrganizationUnit/OrganizationUnitModel.js))**
   - **Fields:** `tenantId` (required), `name` (`multilingualRequired`), `typeId` (`OrganizationUnitTypeModel`), `parentId` (`OrganizationUnitModel`), `description` (`multilingualOptional`), `status` (`"active" | "inactive"`), `createdBy` (required).
   - **Indexes:** Unique `{ tenantId, parentId, "name.en" }` (`uniq_active_sibling_name`) and lookup `{ tenantId, parentId, status }`.

6. **`TenantMembershipModel` ([TenantMembershipModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/TenantMembership/TenantMembershipModel.js))**
   - **Fields:** `tenantId` (required), `userId` (`UserModel`), `studentId` (`StudentModel`), `status` (`"active" | "inactive"`), `validFrom` (default `Date.now`), `validUntil`, `createdBy`.
   - **Design Role:** Authoritative portal access link for a user in a university. A single `UserModel` can hold multiple `TenantMembershipModel` records across different universities.

---

### 2.2 RBAC, Staff Appointments & Delegation (6 Models)

| Model | File Path | Primary Responsibility | Key Unique Indexes |
| :--- | :--- | :--- | :--- |
| `PermissionCategoryModel` | [PermissionCategoryModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/PermissionCategory/PermissionCategoryModel.js) | Categorizes permissions (e.g., Admissions, Registrar) | None |
| `PermissionModel` | [PermissionModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/Permission/PermissionModel.js) | Atomic capability (`code_name`) + sensitivity flag | `code_name` (global) |
| `GroupModel` | [GroupModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/Group/GroupModel.js) | Reusable role/permission bundle (`lstOfPrms[]`) | None (no `tenantId`!) |
| `StaffAccessModel` | [StaffAccessModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/StaffAccess/StaffAccessModel.js) | Unit-scoped permission grants/denials for a membership | `(tenantId, membershipId, organizationUnitId)` |
| `UserPositionModel` | [UserPositionModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/UserPosition/UserPositionModel.js) | Person's staff appointment, eligibility & inline delegate | `(tenantId, sourceSystem, externalId)` partial |
| `DelegationModel` | [DelegationModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/Delegation/DelegationModel.js) | Formal approval-gated position permission delegation | None |

#### Deep Dive Details
1. **`PermissionCategoryModel` & `PermissionModel`**:
   - `PermissionCategoryModel` has `name` (`multilingualRequired`) and `createdBy` (required). No `status` field, no `optimisticConcurrency`.
   - `PermissionModel` defines `code_name` (`String`, required, unique, lowercase, trim — e.g., `view_users`), `name` (`multilingualRequired`), `category` (required ref), `isSensitivePermission` (`"yes" | "no"`, default `"no"`), `createdBy` (required).
2. **`GroupModel`**:
   - `name` (`multilingualRequired`), `lstOfPrms` (`[ObjectId -> PermissionModel]`), `status` (`"active" | "inactive"`), `createdBy`.
   - **Architectural Flaw:** Has **no `tenantId`** and **no `optimisticConcurrency`**. Any group mutation impacts all tenants.
3. **`StaffAccessModel`**:
   - Connects `tenantId` + `membershipId` (`TenantMembershipModel`) + `organizationUnitId` (`OrganizationUnitModel`, default `null` for tenant-wide scope).
   - `includeDescendants` (`Boolean`, default `false`) determines whether permissions cascade down the `OrganizationUnit` tree.
   - Effective permission algebra: `group[]` (`GroupModel`) + `addPrms[]` (`PermissionModel`) − `restrictedPrms[]` (`PermissionModel`).
   - Lifecycle: `status` (`"active" | "revoked"`), `validFrom`, `validUntil`, `reason`, `grantedBy`.
4. **`UserPositionModel`**:
   - Connects `tenantId`, `personId` (`PersonModel`), and `organizationUnitId` (`OrganizationUnitModel`).
   - Stores multilingual `name` and `officialTitle`, `startDate`, `endDate`, `status` (`"active" | "expired"`), `courseEligible` (`"yes" | "no"`), `advisingEligible` (`"yes" | "no"`).
   - Also embeds `temporaryDelegateAssigned` (`"yes" | "no"`) and `delegated_personnel` (`ObjectId -> UserModel`, required when `"yes"`), plus import provenance (`sourceSystem`, `externalPersonId`, `externalId`, `importBatchId`).
   - **Important:** `UserPositionModel` is an HR/academic appointment, **not** an authorization grant. A person can be a student and hold multiple active appointments simultaneously without needing a `UserModel` account at import time.
5. **`DelegationModel`**:
   - Connects `tenantId`, `fromPosition` (`UserPositionModel`, required), `organizationUnitId` (required), `delegator` (`UserModel`, required), `delegatee` (`UserModel`, required), `permissionIds[]`, `startDate` (required), `endDate`.
   - Lifecycle: `status` (`"pending" | "rejected" | "active" | "revoked"`), `activatedBy`/`activatedAt`, `rejectedBy`/`rejectedAt`/`rejectionExplanation`, `revokedBy`/`revokedAt`/`revokeExplanation`/`revokingLtr`, `delegationLtr`, `createdBy` (required).
   - Lacks `optimisticConcurrency: true`.

---

### 2.3 Sessions, Network Security, Audit, Integrations & Notifications (6 Models)

| Model | File Path | Primary Responsibility | Key Unique Indexes |
| :--- | :--- | :--- | :--- |
| `ActiveSessionModel` | [ActiveSessionModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/ActiveSession/ActiveSessionModel.js) | Tenant-scoped portal sessions (`student` / `staff`) | `sid` |
| `PlatformSessionModel` | [PlatformSessionModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/PlatformSession/PlatformSessionModel.js) | Platform-wide super-admin / device sessions | `sid` |
| `IPModel` | [IPModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/IP/IPModel.js) | Tenant-scoped IP `allow` / `deny` rules | `(tenantId, address)` |
| `AuditLogModel` | [AuditLogModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/Audit/AuditLogModel.js) | Unified `tenant` & `platform` audit trail | None |
| `OrganizationIntegrationModel` | [OrganizationIntegrationModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/OrganizationIntegration/OrganizationIntegrationModel.js) | External API credentials & scoped permissions | `(tenantId, code)` |
| `NotificationModel` | [NotificationModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/Notification/NotificationModel.js) | Multi-channel (`in_app`, `email`, `sms`) delivery queue | `(tenantId, idempotencyKey)` |

#### Deep Dive Details
- **`ActiveSessionModel`**: Stores `tenantId`, `userId`, `membershipId`, `sid`, `portal` (`"student"` default; comment says `student, staff`, no enum), `refreshTokenHash` (`select: false`), `tokenFamilyId`, `securityVersion`, `authenticationMethod` (`"password"` default; comment says `password, sso`, no enum), `mfaVerifiedAt`, `deviceLabel`, `userAgentHash`, `ipHash`, `issuedAt`, `lastSeenAt`, `expiresAt` (TTL `expireAfterSeconds: 0`), `revokedAt`, `revokedBy`, `revocationReason`, `createdBy`.
- **`PlatformSessionModel`**: Mirrors `ActiveSessionModel` without `tenantId`/`membershipId`/`portal`/`authenticationMethod`, adding `deviceType`, `browserName`, `operatingSystem`, and indexes `{ userId, revokedAt, expiresAt, lastSeenAt }` and `{ userId, tokenFamilyId }` for Gmail-style device management and selective logout.
- **`IPModel`**: Stores `tenantId`, `address` (exact string), `action` (default `"deny"`, no enum), `reason`, `status` (`"active" | "revoked"`), `validFrom`, `validUntil`, `createdBy`.
- **`AuditLogModel`**: Unifies tenant and platform auditing via `scope` (`"tenant" | "platform"`), `tenantId`, `targetTenantId` (platform events affecting a tenant without exposing to tenant), `actorId`, `actorType` (default `"user"`), `actingForId` (for delegation), `delegationId`, `portal`, `action`, `module`, `entityType`, `entityId`, `outcome`, `requestId`, `sessionId`, `requestPath`, `httpMethod`, `ipAddress`, `reason`, `changedFields[]`, `details` (`required: true`), `occurredAt`.
- **`OrganizationIntegrationModel`**: Machine-to-machine integration config per tenant (`code`, `provider`, `endpoint`, `secretReference` `select: false`, `apiKeyHash` `select: false`, `permissionIds[]`, `status: "disabled" | "active" | "revoked"`, `expiresAt`).
- **`NotificationModel`**: Per-membership notifications (`recipientMembershipId`, multilingual `title` & `body`, `channel`, `idempotencyKey`, `status: "queued" | "sent" | "failed" | "cancelled"`, `attempts`, `scheduledAt`, `sentAt`, `readAt`, `errorCode`).

---

### 2.4 Student Identity, Identifiers & Academic Lifecycle (12 Models)

| Model | File Path | Primary Responsibility | Key Unique Indexes |
| :--- | :--- | :--- | :--- |
| `StudentModel` | [StudentModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/Student/StudentModel.js) | Durable tenant-scoped student identity (no student number/status) | `(tenantId, personId)`, `(tenantId, sourceSystem, externalId)` partial |
| `StudentIdentifierModel` | [StudentIdentifierModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/StudentIdentifier/StudentIdentifierModel.js) | Versioned `studentNumber` strings & numbering policy | `(tenantId, studentNumber)`, `(tenantId, sourceSystem, externalId)` partial |
| `EnrollmentGroupTypeModel` | [EnrollmentGroupTypeModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/EnrollmentGroupType/EnrollmentGroupTypeModel.js) | Catalog of multi-program links (`fast_track`, `dual_degree`, `concurrent`) | `(tenantId, code)` |
| `StudentEnrollmentGroupModel` | [StudentEnrollmentGroupModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/StudentEnrollmentGroup/StudentEnrollmentGroupModel.js) | Links related `StudentProgramEnrollment` records | `(tenantId, code)` (**BUG: `code` missing in schema!**) |
| `CohortModel` | [CohortModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/Cohort/CohortModel.js) | Intake catalog (`startDate`, `endDate`, `status`) | `(tenantId, code)` |
| `StudyModeModel` | [StudyModeModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/StudyMode/StudyModeModel.js) | Delivery mode (`regular`, `extension`, `evening`) | `(tenantId, code)` (**BUG: `code` missing in schema!**) |
| `StudentProgramEnrollmentModel` | [StudentProgramEnrollmentModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/StudentProgramEnrollment/StudentProgramEnrollmentModel.js) | One admission into an entry Program + pinned policy/curriculum/pathway | `(tenantId, enrollmentNumber)`, `(tenantId, sourceSystem, externalId)` partial |
| `ProgramPathwayVersionModel` | [ProgramPathwayVersionModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/ProgramPathwayVersion/ProgramPathwayVersionModel.js) | Rule set version for a `(entryProgramId, decisionProgramId)` choice point | `(tenantId, entryProgramId, decisionProgramId, version)` |
| `ProgramPathwayModel` | [ProgramPathwayModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/ProgramPathway/ProgramPathwayModel.js) | Directed progression edge (`fromProgramId -> toProgramId`) in a version | `(tenantId, versionId, fromProgramId, toProgramId)` |
| `PathwayChoiceWindowModel` | [PathwayChoiceWindowModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/PathwayChoiceWindow/PathwayChoiceWindowModel.js) | Timed cohort or single-student major/specialization selection window | `(tenantId, code)`, `(tenantId, approvalWorkflowInstanceId)` partial |
| `StudentPathwayChoiceModel` | [StudentPathwayChoiceModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/StudentPathwayChoice/StudentPathwayChoiceModel.js) | Student's ranked preferences (`rank`, `optionId`) & approval outcome | `(tenantId, windowId, enrollmentId)`, `(tenantId, workflowInstanceId)` partial |
| `StudentProgramPlacementModel` | [StudentProgramPlacementModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/StudentProgramPlacement/StudentProgramPlacementModel.js) | Dated academic stage inside an enrollment (e.g., Common -> Major -> Spec) | `(tenantId, enrollmentId, status)` partial `status: "active"`, `(tenantId, studentChoiceId)` partial |

#### Key Modeling Highlights
- **Identity vs. Admission Separation:** `StudentModel` holds no `studentNumber`, `admissionDate`, or `studentStatus`. A student returning for a PhD years later gets a new `StudentProgramEnrollmentModel` and optionally a new `StudentIdentifierModel` (`numberPolicy`: `institution_lifetime | enrollment_group | program_specific | legacy`) without duplicating `PersonModel` or `StudentModel`.
- **Stage Progression Inside One Admission:** `StudentProgramEnrollmentModel` pins initial `programId`, `curriculumVersionId`, `academicPolicyVersionId`, and `pathwayVersionId`. Subsequent major/specialization choices create chained `StudentProgramPlacementModel` records (`previousPlacementId`, `pathwayId`), with a partial unique index guaranteeing **at most one `active` placement per enrollment**.

---

### 2.5 Academic Catalog, Calendar, Curricula & Policies (10 Models)

| Model | File Path | Primary Responsibility | Key Unique Indexes |
| :--- | :--- | :--- | :--- |
| `AcademicLevelModel` | [AcademicLevelModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/AcademicLevel/AcademicLevelModel.js) | Global academic tiers (`UG`, `PG`, `PHD`) | `levelCode`, `levelNumber` |
| `ProgramTypeModel` | [ProgramTypeModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/ProgramType/ProgramTypeModel.js) | Global program kinds (`Degree`, `Diploma`, `TVET`) | `name.en`, `name.am` |
| `ProgramModel` | [ProgramModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/Program/ProgramModel.js) | Tenant academic programs (`isAwardDestination: "yes"|"no"`) | `(tenantId, code)` |
| `AcademicYearModel` | [AcademicYearModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/AcademicYear/AcademicYearModel.js) | Tenant calendar year per `calendarCode` (`regular_main`, `evening_main`) | `(tenantId, calendarCode, code)` |
| `AcademicTermModel` | [AcademicTermModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/AcademicTerm/AcademicTermModel.js) | Dated terms under a year + single-date or date-range `events[]` | `(tenantId, academicYearId, code)`, `(tenantId, academicYearId, regularTermNumber)` partial |
| `CourseModel` | [CourseModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/Course/CourseModel.js) | Stable tenant course code + `currentVersionId` pointer | `(tenantId, code)` |
| `CourseVersionModel` | [CourseVersionModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/CourseVersion/CourseVersionModel.js) | Immutable course content, `contactHours[]`, `learningOutcomes[]`, `syllabusPath` | `(tenantId, courseId, version)` |
| `CurriculumVersionModel` | [CurriculumVersionModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/CurriculumVersion/CurriculumVersionModel.js) | Versioned study periods, exact `CourseVersion` requirements & local credit hours | `(tenantId, programId, code)`, `(tenantId, programId, seriesCode, version)` |
| `GradingScaleVersionModel` | [GradingScaleVersionModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/GradingScaleVersion/GradingScaleVersionModel.js) | Versioned numeric grade bands, rounding & non-GPA special grades | `(tenantId, code, version)` |
| `AcademicPolicyVersionModel` | [AcademicPolicyVersionModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/AcademicPolicyVersion/AcademicPolicyVersionModel.js) | Versioned credit loads, registration, GPA repeat/rounding, standing & graduation rules | `(tenantId, code, version)` |

#### Key Modeling Highlights
- **Local Credit Ownership:** `CourseVersionModel` carries no global credit value. Instead, `CurriculumVersionModel.requirements[]` pins an exact `courseVersionId` and stores the receiving program's local `credits`, `courseCategory` (`major_compulsory | supporting_common`), `prerequisites[]`, and `corequisiteCourseIds[]`.
- **Policy Immutability:** `AcademicPolicyVersionModel` pins a `GradingScaleVersionModel` and defines `creditLoadRules`, `registrationRules`, `gpaRules`, `standingRules`, `progressionRules`, and `graduationRules`, scoped by `programIds`, `academicLevelIds`, `studyModeIds`, and `campusIds`.

---

### 2.6 Dynamic Forms, Workflows & Registration Campaigns (6 Models)

| Model | File Path | Primary Responsibility | Key Unique Indexes |
| :--- | :--- | :--- | :--- |
| `FormDefinitionModel` | [FormDefinitionModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/FormDefinition/FormDefinitionModel.js) | Versioned bilingual dynamic forms (8 field types + constraints) | `(tenantId, code, version)` |
| `FormSubmissionModel` | [FormSubmissionModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/FormSubmission/FormSubmissionModel.js) | Typed `answers[]` linked to `fieldKey`, `reason`, `attachmentEvidence[]` | None |
| `WorkflowDefinitionModel` | [WorkflowDefinitionModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/WorkflowDefinition/WorkflowDefinitionModel.js) | Versioned multi-step unit approval templates (`steps[].orgunitId`) | `(tenantId, code, version)` |
| `WorkflowInstanceModel` | [WorkflowInstanceModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/WorkflowInstance/WorkflowInstanceModel.js) | Active/completed approval run for any `subjectType`/`subjectId` | `(tenantId, idempotencyKey)` partial |
| `WorkflowTaskModel` | [WorkflowTaskModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/WorkflowTask/WorkflowTaskModel.js) | Per-step task inbox (`orgunitId`, `reviewGroupId`, `assignedMembershipId`, `assignedPositionId`) | `(tenantId, instanceId, step)` |
| `RegistrationCampaignModel` | [RegistrationCampaignModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/RegistrationCampaign/RegistrationCampaignModel.js) | Timed `initial`/`periodic` registration windows + balanced reviewer teams | `(tenantId, code, version)`, `(tenantId, approvalWorkflowInstanceId)` partial |

#### Key Modeling Highlights
- **Unit-Driven Workflow Security:** `WorkflowDefinitionModel.steps[]` binds each numeric `step` to an `orgunitId` (`OrganizationUnitModel`) and `documentRequirement` (`not_required | mandatory_on_approval | mandatory_on_rejection | mandatory_always`). When `RegistrationCampaignModel` uses `balanced_groups`, each embedded reviewer group specifies `stepAssignments` and routes incoming `WorkflowInstance` tasks to team inboxes (`reviewGroupId`) where eligible unit staff atomically claim `WorkflowTaskModel` using `assignedMembershipId` + `assignedPositionId`.

---

### 2.7 Document Issuance, Letterheads & CMS (4 Models)

| Model | File Path | Primary Responsibility | Key Unique Indexes |
| :--- | :--- | :--- | :--- |
| `LetterHeaderFooterVersionModel` | [LetterHeaderFooterVersionModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/LetterHeaderFooterVersion/LetterHeaderFooterVersionModel.js) | Versioned header/footer/watermark paths scoped by unit/docType/cohort/dates | `(tenantId, code, version)` |
| `IssuedDocumentModel` | [IssuedDocumentModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/IssuedDocument/IssuedDocumentModel.js) | Immutable issued PDFs, QR verification credentials, `signatories[]` snapshots | `(tenantId, documentNumber)`, `verificationId` partial |
| `DocumentRevocationModel` | [DocumentRevocationModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/DocumentRevocation/DocumentRevocationModel.js) | Explicit revocation audit record for an issued document | `(tenantId, documentId)` |
| `CMSContentModel` | [CMSContentModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/CMSContent/CMSContentModel.js) | Versioned `page`, `announcement`, `news`, `faq` with `audience` scoping | `(tenantId, slug, revision)` |

#### Key Modeling Highlights
- **QR Verification Design:** `IssuedDocumentModel` separates public `verificationId` (unique lookup) from `verificationTokenHash` (bcrypt, `select: false`) and `verificationTokenEncrypted` (`select: false`, keyed by `verificationTokenKeyVersion` so identical reprints regenerate the exact same QR code). `signatories[]` snapshots `Person.signature` (Base64) and `officialTitle` at issuance time.

---

### 2.8 Bulk Import Pipeline & Sample API Model (5 Models)

| Model | File Path | Primary Responsibility | Key Unique Indexes |
| :--- | :--- | :--- | :--- |
| `ImportTargetModel` | [ImportTargetModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/ImportTarget/ImportTargetModel.js) | Versioned business import tasks (`students`, `staff`, `appointments`, etc.) & field metadata | `(tenantId, code, version)` |
| `ImportTemplateModel` | [ImportTemplateModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/ImportTemplate/ImportTemplateModel.js) | Maps spreadsheet columns to validated `fieldKey`s on an `ImportTarget` | `(tenantId, code, version)` |
| `ImportBatchModel` | [ImportBatchModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/ImportBatch/ImportBatchModel.js) | Upload metadata, file checksum, mode (`create|update|upsert`), row counters | `(tenantId, idempotencyKey)` |
| `ImportRowModel` | [ImportRowModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/ImportRow/ImportRowModel.js) | Per-row staged values, validation errors & model-level result lineage | `(tenantId, batchId, rowNumber)` |
| `ProductModel` | [ProductModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/Product/ProductModel.js) | Generic e-commerce product CRUD (unscoped boilerplate from template) | `sku` |

---

## 3. User Management Flow Diagrams & Detailed Explanations

### 3.1 Entity-Relationship Architecture

The following ER diagram captures every entity involved in User Management, Multi-Tenancy, Staff Appointments, RBAC, Delegation, Sessions, and Auditing.

```mermaid
erDiagram
    OrganizationModel ||--o{ OrganizationModel : "parentOrg (branch)"
    OrganizationModel ||--o{ OrganizationUnitTypeModel : "defines types"
    OrganizationModel ||--o{ OrganizationUnitModel : "owns units"
    OrganizationUnitTypeModel ||--o{ OrganizationUnitModel : "classifies"
    OrganizationUnitModel ||--o{ OrganizationUnitModel : "parentId hierarchy"

    PersonModel }o--o{ OrganizationModel : "tenantIds[] visibility"
    PersonModel ||--o| UserModel : "1:0..1 login account"
    PersonModel ||--o{ StudentModel : "1:0..N per tenant"
    PersonModel ||--o{ UserPositionModel : "1:0..N appointments"

    OrganizationModel ||--o{ TenantMembershipModel : "scopes"
    UserModel ||--o{ TenantMembershipModel : "member of"
    StudentModel ||--o| TenantMembershipModel : "optional student link"

    TenantMembershipModel ||--o{ StaffAccessModel : "holds unit grants"
    OrganizationUnitModel ||--o{ StaffAccessModel : "scopes grant"
    GroupModel }o--o{ StaffAccessModel : "group[]"
    PermissionCategoryModel ||--o{ PermissionModel : "categorizes"
    PermissionModel }o--o{ GroupModel : "lstOfPrms[]"
    PermissionModel }o--o{ StaffAccessModel : "addPrms[] / restrictedPrms[]"

    OrganizationUnitModel ||--o{ UserPositionModel : "assigns unit"
    UserModel ||--o{ UserPositionModel : "delegated_personnel (inline)"
    UserPositionModel ||--o{ DelegationModel : "fromPosition"
    UserModel ||--o{ DelegationModel : "delegator / delegatee"
    PermissionModel }o--o{ DelegationModel : "permissionIds[]"

    UserModel ||--o{ PlatformSessionModel : "platform logins"
    UserModel ||--o{ ActiveSessionModel : "tenant logins"
    TenantMembershipModel ||--o{ ActiveSessionModel : "portal session"
    OrganizationModel ||--o{ IPModel : "IP allow/deny"
    UserModel ||--o{ AuditLogModel : "actorId / actingForId"
    DelegationModel ||--o{ AuditLogModel : "delegationId"
```

#### Architectural Explanation of Relationships
- **Single Human, Multiple Roles & Multiple Universities (`PersonModel` -> `UserModel` + `TenantMembershipModel`):**
  A human exists once in `PersonModel`, with `tenantIds[]` tracking which universities have visibility into that person. A single `UserModel` authenticates that human globally (`personId` unique). `TenantMembershipModel` binds that `UserModel` to each `OrganizationModel` (`tenantId`) and optionally links their `StudentModel` if they study there.
- **Appointments Without Login Accounts (`PersonModel` -> `UserPositionModel`):**
  HR imports can create a `PersonModel` and `UserPositionModel` before the staff member ever activates a `UserModel` login. Conversely, holding a `UserPositionModel` **never** grants API permissions on its own—permissions only come from `StaffAccessModel` attached to an active `TenantMembershipModel`.
- **Dual-Portal Support Without Account Duplication:**
  A PhD student who also lectures at the same university has **one** `PersonModel`, **one** `UserModel`, **one** `TenantMembershipModel` (with `studentId` populated), **one** `StudentModel`, **one or more** `UserPositionModel` appointments, and **one or more** `StaffAccessModel` grants. At login/portal-switch, `ActiveSessionModel.portal` tracks whether the current session is acting in `"student"` or `"staff"` mode.

---

### 3.2 User Onboarding, Dual-Role & Import Provisioning Flow

This diagram illustrates how people, login accounts, student profiles, staff appointments, memberships, and staff permissions are provisioned both manually and via the Bulk Import pipeline (`importCatalogService` + `importExecutorService`).

```mermaid
flowchart TD
    Start([Onboarding Trigger]) --> Source{Provisioning Channel}

    Source -->|Bulk Excel Import| Cat[Select Published ImportTarget & Template<br/>importCatalogService.js]
    Cat --> Parse[Upload & Parse Workbook<br/>Create ImportBatchModel]
    Parse --> Exec[Execute Rows via importExecutorService.js]
    Exec --> Target{Target Code}

    Target -->|students| FindStu[Find StudentModel by tenantId + externalId]
    FindStu -->|Not Found| MatchPerson1[Match PersonModel by tenantIds + email]
    MatchPerson1 -->|Not Found| CreateP1[Create PersonModel<br/>add tenantId to tenantIds]
    CreateP1 --> CreateS[Create StudentModel]
    MatchPerson1 -->|Found| CreateS

    Target -->|staff / appointments| MatchPerson2[Match PersonModel by tenantIds + email]
    MatchPerson2 -->|Not Found| CreateP2[Create PersonModel<br/>add tenantId to tenantIds]
    MatchPerson2 -->|Found| UpsertPos[Upsert UserPositionModel<br/>by tenantId + externalId]
    CreateP2 --> UpsertPos

    Source -->|Manual Admin / Admission| CheckP{Person exists by<br/>email or id_number?}
    CheckP -->|No| CreateP3[Create PersonModel<br/>with tenantIds: tenantId]
    CheckP -->|Yes| VerifyCross[Verify cross-tenant identity<br/>Append tenantId to Person.tenantIds]
    CreateP3 --> RoleBranch{Provisioned Roles}
    VerifyCross --> RoleBranch

    RoleBranch -->|Student| CreateStuM[Create StudentModel + StudentIdentifier<br/>+ StudentProgramEnrollment]
    RoleBranch -->|Staff| CreatePosM[Create UserPositionModel<br/>under OrganizationUnit]

    CreateS --> NeedLogin{Needs Portal Login?}
    UpsertPos --> NeedLogin
    CreateStuM --> NeedLogin
    CreatePosM --> NeedLogin

    NeedLogin -->|No| DoneNoLogin([Profile/Appointment Saved<br/>No UserModel Yet])
    NeedLogin -->|Yes| CheckUser{UserModel exists<br/>for personId?}
    CheckUser -->|No| CreateUser[Create UserModel<br/>temp passwordHash, hasChangedPwd: no<br/>securityVersion: 0]
    CheckUser -->|Yes| ReuseUser[Reuse Existing UserModel]
    CreateUser --> UpsertMem[Create/Update TenantMembershipModel<br/>tenantId + userId + optional studentId]
    ReuseUser --> UpsertMem

    UpsertMem --> IsStaff{Has Staff Role?}
    IsStaff -->|No| Audit1[Write AuditLogModel]
    IsStaff -->|Yes| GrantAccess[Create StaffAccessModel<br/>membershipId + orgUnitId + group/addPrms/restrictedPrms]
    GrantAccess --> Audit1
    Audit1 --> End([Provisioning Complete])
```

#### Flow Details & Current Gaps
1. **Implemented Today:** Only the `students`, `student_identifiers`, `staff`, and `appointments` paths inside `importExecutorService.js` exist as code—and even those currently fail validation on new `PersonModel` inserts because `id_number` and `dateOfBirth` are not passed.
2. **Compensating Rollback:** On row error, `importExecutorService.js` deletes records it created in reverse order (does not use MongoDB multi-document transactions, and cannot roll back updates to existing records).
3. **Account Activation Gap:** Neither `importExecutorService` nor any controller creates `UserModel`, `TenantMembershipModel`, or `StaffAccessModel` yet.

---

### 3.3 Authentication, Session Lifecycle & Portal Context Flow

Because the platform separates **platform-wide** administration (`PlatformSessionModel`) from **tenant-bound** operations (`ActiveSessionModel`), login, refresh, selective device logout, and global revocation follow two coordinated tracks.

```mermaid
sequenceDiagram
    autonumber
    actor Client as User / Browser
    participant IP as IP Policy Check<br/>(IPModel)
    participant Auth as Auth Service<br/>(UserModel + Membership)
    participant Sess as Session Store<br/>(Platform / ActiveSession)
    participant Audit as AuditLogModel

    Client->>IP: POST /login (email, password, portal, tenantId?)
    IP->>IP: Check tenantId/global active IP rules (validFrom..validUntil)
    alt IP Denied
        IP->>Audit: Log failure (outcome: denied)
        IP-->>Client: 403 Forbidden
    end

    IP->>Auth: Lookup PersonModel by email -> UserModel (+passwordHash)
    Auth->>Auth: Check User.status === "active" & lockoutUntil <= now
    alt Locked or Inactive
        Auth->>Audit: Log failure (account locked/inactive)
        Auth-->>Client: 423 Locked / 403 Forbidden
    end

    Auth->>Auth: Verify passwordHash (bcryptjs)
    alt Invalid Password
        Auth->>Auth: Inc failedLoginAttempts; set lockoutUntil if threshold hit
        Auth->>Audit: Log failure (invalid credentials)
        Auth-->>Client: 401 Unauthorized
    end

    Auth->>Auth: Reset failedLoginAttempts, update lastLoginAt
    alt User.hasChangedPwd === "no"
        Auth-->>Client: 200/403 Force Password Change Required
    end

    alt Platform Portal (User.isSuperAdmin === "yes" & no tenantId)
        Auth->>Sess: Create PlatformSessionModel (sid, tokenFamilyId, securityVersion, refreshTokenHash, device meta)
        Sess->>Audit: Log scope: "platform" login
        Sess-->>Client: Access JWT (sid, sv) + Refresh Cookie
    else Tenant Portal (portal: "student" | "staff")
        Auth->>Auth: Verify TenantMembershipModel (tenantId, userId, status: "active", validFrom..validUntil)
        alt Portal === "student"
            Auth->>Auth: Verify membership.studentId exists
        else Portal === "staff"
            Auth->>Auth: Verify active StaffAccessModel or eligible UserPositionModel
        end
        Auth->>Sess: Create ActiveSessionModel (tenantId, membershipId, sid, portal, tokenFamilyId, securityVersion)
        Sess->>Audit: Log scope: "tenant" login
        Sess-->>Client: Tenant-Scoped Access JWT + Refresh Cookie
    end

    Note over Client,Sess: Token Refresh & Revocation
    Client->>Sess: POST /refresh (refreshToken, sid)
    Sess->>Sess: Verify revokedAt == null, expiresAt > now, hash match, User.securityVersion == session.securityVersion
    alt Reuse of Rotated Token Detected
        Sess->>Sess: Revoke entire tokenFamilyId
        Sess->>Audit: Log security alert
        Sess-->>Client: 401 Re-auth Required
    else Valid Refresh
        Sess->>Sess: Rotate refreshTokenHash + update lastSeenAt
        Sess-->>Client: New Access JWT + Refresh Token
    end

    Note over Client,Audit: Selective vs Global Logout
    Client->>Sess: POST /logout-device (sid) OR /logout-all
    alt Single Device
        Sess->>Sess: Set revokedAt, revokedBy, revocationReason on matching sid
    else All Devices
        Sess->>Auth: Increment UserModel.securityVersion (+1) & revoke all active sessions
    end
```

---

### 3.4 Authorization & Effective Permission Resolution Flow

When an authenticated request hits a protected tenant or platform endpoint, authorization cannot rely on `User.isSuperAdmin` or `OrganizationUnit` labels alone. The intended evaluation pipeline works as follows:

```mermaid
flowchart TD
    Req([Incoming Request + JWT<br/>userId, sid, tenantId, portal, sv]) --> ValidateSess[Load ActiveSession / PlatformSession by sid]
    ValidateSess --> SessValid{Session active,<br/>not expired, not revoked,<br/>sv == User.securityVersion?}
    SessValid -->|No| Deny401([401 Unauthorized])
    SessValid -->|Yes| UserActive{User.status === active?}
    UserActive -->|No| Deny403([403 Account Inactive])

    UserActive -->|Yes| IsPlat{Platform Route &<br/>User.isSuperAdmin == yes?}
    IsPlat -->|Yes| AllowPlat([Allow Platform Operation<br/>Audit scope: platform])
    IsPlat -->|No| TenantCheck[Load TenantMembershipModel<br/>tenantId + userId]

    TenantCheck --> MemValid{Membership exists,<br/>status == active,<br/>within validFrom..validUntil?}
    MemValid -->|No| Deny403
    MemValid -->|Yes| PortalType{portal == student?}

    PortalType -->|Yes| StudentGuard[Verify membership.studentId<br/>Enforce resource ownership:<br/>studentId == target.studentId]
    StudentGuard --> AllowStu([Allow Student Operation])

    PortalType -->|No: staff| TargetUnit[Determine Target organizationUnitId<br/>from resource / request]
    TargetUnit --> FetchGrants[Query StaffAccessModel<br/>tenantId, membershipId, status: active,<br/>validFrom <= now <= validUntil]
    FetchGrants --> ScopeMatch{Matches target unit OR<br/>includeDescendants == true<br/>and target is child unit?}

    ScopeMatch -->|Yes| ComputePrms[Compute Direct Permissions:<br/>P_direct = Union of active Group.lstOfPrms<br/>Union addPrms Minus restrictedPrms]
    ScopeMatch -->|No| CheckDel

    ComputePrms --> HasDirect{Required permission<br/>in P_direct?}
    HasDirect -->|Yes| SensitiveCheck{Permission.isSensitivePermission<br/>=== yes?}
    HasDirect -->|No| CheckDel[Query DelegationModel<br/>tenantId, delegatee: userId, status: active,<br/>startDate <= now <= endDate,<br/>matching organizationUnitId]

    CheckDel --> DelValid{Delegation valid &<br/>fromPosition active &<br/>required perm in permissionIds?}
    DelValid -->|No| AuditDeny[Log AuditLog outcome: denied] --> Deny403
    DelValid -->|Yes| SetActing[Attach actingForId = delegator<br/>and delegationId to req context]
    SetActing --> SensitiveCheck

    SensitiveCheck -->|Yes| ExtraGuard[Require recent mfaVerifiedAt /<br/>re-auth / extra audit detail]
    SensitiveCheck -->|No| AllowStaff([Allow Staff Operation<br/>Audit actorId + actingForId + delegationId])
    ExtraGuard --> AllowStaff
```

---

### 3.5 Position Delegation & Temporary Coverage Flow

This diagram shows the lifecycle of `DelegationModel` alongside `UserPositionModel`'s inline delegate fields, highlighting where the two models interact (and currently conflict).

```mermaid
stateDiagram-v2
    [*] --> Pending: Delegator creates DelegationModel\n(fromPosition, delegatee, permissionIds, startDate, delegationLtr)
    Pending --> Active: Authorized Approver activates\n(activatedBy, activatedAt)
    Pending --> Rejected: Approver rejects\n(rejectedBy, rejectedAt, rejectionExplanation)
    Active --> Revoked: Delegator / Admin revokes\n(revokedBy, revokedAt, revokeExplanation, revokingLtr)
    Active --> Expired_Logical: Current time > endDate\n(No auto-transition job in schema!)

    note right of Active
        Gaps in current schema:
        1. UserPositionModel also has
           temporaryDelegateAssigned & delegated_personnel
           which is NOT linked to DelegationModel!
        2. No automatic check if fromPosition
           becomes expired or delegator's
           StaffAccess is revoked.
    end note
```

---

## 4. Shortcomings Analysis (Bugs, Schema Flaws & Architectural Gaps)

Every shortcoming below was directly verified from the source files in this workspace.

### 4.1 Critical Runtime & Compile-Time Bugs

1. **`PersonModel.js` Throws `ReferenceError: Schema is not defined` on Load**
   - **Location:** [models/Person/PersonModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/Person/PersonModel.js#L8)
   - **Problem:** Line 1 only imports `const mongoose = require("mongoose");`, but line 8 writes `const addressSchema = new Schema({...})` instead of `new mongoose.Schema({...})`.
   - **Impact:** Requiring `PersonModel.js` or `models/index.js` crashes the entire Node.js process immediately.

2. **Unique Indexes Defined on Non-Existent `code` Fields (`StudentEnrollmentGroupModel` & `StudyModeModel`)**
   - **Locations:**
     - [models/StudentEnrollmentGroup/StudentEnrollmentGroupModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/StudentEnrollmentGroup/StudentEnrollmentGroupModel.js#L51): `studentEnrollmentGroupSchema.index({ tenantId: 1, code: 1 }, { unique: true });` — `code` does not exist in the schema.
     - [models/StudyMode/StudyModeModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/StudyMode/StudyModeModel.js#L28): `studyModeSchema.index({ tenantId: 1, code: 1 }, { unique: true });` — `code` does not exist in the schema.
   - **Impact:** MongoDB indexes missing fields as `null`. Because the indexes are `unique: true`, creating a **second** `StudentEnrollmentGroup` or a **second** `StudyMode` within the same `tenantId` will fail with `E11000 duplicate key error` on `{ tenantId, code: null }`. Meanwhile, the code in `models/README.md` and `tests/model-design.test.js:1906, 2235` assumes `code` exists!

3. **`importExecutorService.js` & `tests/model-design.test.js` Fail `PersonModel` Required Field Validation**
   - **Locations:**
     - [models/Person/PersonModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/Person/PersonModel.js#L31-L56) marks `id_number` (`String`) and `dateOfBirth` (`Date`) as `required: true`.
     - [services/ImportExecutor/importExecutorService.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/services/ImportExecutor/importExecutorService.js#L61-L69) (`executeStudents`) and lines [137–145](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/services/ImportExecutor/importExecutorService.js#L137-L145) (`executeStaff`) call `PersonModel.create(...)` **without** `id_number` or `dateOfBirth`. Also, unused helper `personData` (lines 31–39) sets `am: value(...) || undefined` which fails `multilingualRequired` if Amharic is omitted.
     - [tests/model-design.test.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/tests/model-design.test.js#L1722-L1728) (and lines 1828, 2151, 2396) also omits `id_number` and `dateOfBirth`.
   - **Impact:** All new-person imports and existing design tests fail Mongoose validation.

4. **Model Catalog Count Mismatch (`models/index.js` vs `tests/model-design.test.js`)**
   - **Locations:** [models/index.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/index.js#L3-L57) exports **55** models (54 LMS models + `ProductModel`), while [tests/model-design.test.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/tests/model-design.test.js#L103) asserts `assert.equal(Object.keys(models).length, 54);`.
   - **Impact:** Model catalog test fails even after fixing `PersonModel.js`.

5. **Severely Broken `OrganizationController.js` & `LanguageTranslate1.js`**
   - **Locations:** [controllers/OrganizationController/OrganizationController.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/controllers/OrganizationController/OrganizationController.js) & [utils/Language/LanguageTranslate1.js/LanguageTranslate1.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/utils/Language/LanguageTranslate1.js/LanguageTranslate1.js)
   - **Problems:**
     - Line 6: `const LANGUAGES = [en, am];` (`en`/`am` unquoted -> `ReferenceError`).
     - Undefined error helpers (`not_autorized`, `organization_name_required`, `data_parsing_error`, `date_parssing_error`, `missingName`, `description_required`, `no_decription_provided`).
     - Line 59: Reassigns `const name` (`TypeError`).
     - Line 42: Returns `StatusCodes.BAD_GATEWAY` (502) for a client payload error.
     - Line 73: `parsedDesciption !== "object"` (always `true` for objects, rejecting every valid object).
     - Line 78: Reads `description[des]` instead of `parsedDesciption[des]`, and never calls `OrganizationModel.create(...)` or returns `201`.
     - `LanguageTranslate1.js` uses ES Module `export default` in a CommonJS codebase, has a duplicate `Message_en` key on line 16, and references undeclared `lang` (lines 22, 28) and `Fields` (line 28).

6. **Unauthenticated, Unscoped Boilerplate `ProductModel` / `/api/products` Exposed in `server.js`**
   - **Location:** [server.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/server.js#L9), [routes/productRoutes.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/routes/productRoutes.js)
   - **Impact:** Public CRUD endpoints with zero authentication, rate limiting, or tenant scoping coexist alongside an unfinished LMS schema.

---

### 4.2 User Management, Authentication & RBAC Shortcomings

7. **`GroupModel` Is Global (Not Tenant-Scoped) & Lacks Uniqueness/Concurrency Controls**
   - **Location:** [models/Group/GroupModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/Group/GroupModel.js)
   - **Problems:**
     - `GroupModel` has **no `tenantId`**. Role bundles (e.g., "Department Head", "Registrar Officer", "Instructor") cannot be customized per university without affecting every tenant in the database!
     - No unique constraint on group `code` or `name` -> duplicate groups with identical names can proliferate.
     - Missing `optimisticConcurrency: true` -> concurrent permission updates overwrite each other silently.
     - `StaffAccessModel` can reference an `inactive` `GroupModel`, and there is no schema/service boundary distinguishing platform-curated system groups from tenant-created custom groups.

8. **`StaffAccessModel` Unique Index Destroys Grant History & Prevents Re-Granting**
   - **Location:** [models/StaffAccess/StaffAccessModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/StaffAccess/StaffAccessModel.js#L72-L81)
   - **Problem:** The index `{ tenantId: 1, membershipId: 1, organizationUnitId: 1 }` is unconditionally `unique: true`. If a user's access to Unit X is **revoked** (`status: "revoked"`), the system cannot insert a new `StaffAccess` record when they are re-appointed to Unit X later—it is forced to mutate the historical revoked record in place, overwriting `grantedBy`, `validFrom`, `reason`, and `revoked` history!
   - **Additional Gaps:**
     - `tenantId`, `membershipId`, and `grantedBy` are not `required: true`.
     - No `revokedBy`, `revokedAt`, or `revocationReason` fields on `StaffAccessModel` (unlike `ActiveSessionModel`, `PlatformSessionModel`, `DelegationModel`, and `DocumentRevocationModel`).
     - No explicit `administrationLevel` or tenant-admin role distinction (noted as deferred to middleware in `models/README.md:1749-1752`).

9. **No Tree-Traversal Optimization for `StaffAccessModel.includeDescendants`**
   - **Locations:** `StaffAccessModel.includeDescendants` + `OrganizationUnitModel.parentId`
   - **Problem:** `OrganizationUnitModel` only stores a single `parentId` pointer (Adjacency List). Whenever an authorization middleware checks whether a user with `includeDescendants: true` on a College has access to a Course or Student inside a child Department/Program/Section, it must recursively walk `parentId` up or down the tree in MongoDB—expensive and error-prone on every API request.

10. **Global Uniqueness on `PersonModel.email` & `PersonModel.id_number` Causes Multi-Tenant Friction & Leakage**
    - **Location:** [models/Person/PersonModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/Person/PersonModel.js#L79-L93)
    - **Problems:**
      - If University A registers `email: "abebe@gmail.com"` or `id_number: "ET-1234"`, University B attempting to create or import the same person hits an `E11000` duplicate key error.
      - Without a secure cross-tenant person-linking/consent flow, returning a duplicate email/ID error leaks the existence of that person in another tenant, while silently attaching `tenantIds` without verification allows **cross-tenant account/identity hijacking** (University B could overwrite University A's `Person` name, phone, or email!).
      - `PersonModel.phoneNumbers` is a `String` (singular value despite plural name), has no format validation or unique/normalized E.164 handling, and cannot store secondary phone numbers.
      - `PersonModel.signature` embeds raw Base64 strings directly inside `PersonModel` documents (increasing working-set RAM and BSON sizes when listing people).

11. **Removed Authentication Infrastructure Leaves Critical Auth Flows Unbacked**
    - **Locations:** `models/README.md:1467-1469`, `ActiveSessionModel.js`, `PlatformSessionModel.js`, `utils/Language/responseLang.js`
    - **Problems:**
      - `AccountTokenModel`, `AuthenticationIdentityModel`, and `MfaFactorModel` were removed from the catalog, yet `ActiveSessionModel` references `authenticationMethod: "sso"` and `mfaVerifiedAt`, `PlatformSessionModel` references `mfaVerifiedAt`, and `responseLang.js` references forget-password email flows.
      - Without persisted token, SSO-identity, and MFA-factor schemas:
        - Password reset / email verification / invitation tokens have no DB storage, expiry, or single-use hash tracking.
        - `UserModel` has no `mfaEnabled` flag, TOTP secrets, or backup codes.
        - Password history (preventing reuse of last $N$ passwords) and account states (`pending_activation`, `suspended`, `locked`) are absent (`UserModel.status` is only `active | inactive`).

12. **Split & Disconnected Delegation Architecture (`DelegationModel` vs `UserPositionModel`)**
    - **Locations:** [models/Delegation/DelegationModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/Delegation/DelegationModel.js), [models/UserPosition/UserPositionModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/UserPosition/UserPositionModel.js#L40-L52)
    - **Problems:**
      - Two parallel mechanisms exist without any foreign key between them: `UserPositionModel` has `temporaryDelegateAssigned` + `delegated_personnel`, while `DelegationModel` has `fromPosition`, `delegator`, `delegatee`, `permissionIds`. They can contradict each other.
      - **Identity Key Mismatch:** `StaffAccessModel` and `WorkflowTaskModel` attach to `TenantMembershipModel` (`membershipId`), whereas `DelegationModel` and `UserPositionModel.delegated_personnel` reference `UserModel` (`userId`) directly—making joins and tenant-membership status checks inconsistent.
      - **Stale Delegation Privilege Persistence:** If a `delegator` loses permissions in `StaffAccessModel` or their `UserPosition` expires, `DelegationModel` remains `status: "active"` and could still grant `permissionIds` unless dynamically intersected at runtime.
      - **No Auto-Expiration or Overlap Guard:** `DelegationModel` lacks an index/constraint preventing duplicate concurrent `active`/`pending` delegations for the same `(tenantId, fromPosition, delegatee)`, lacks `includeDescendants`, and has no `optimisticConcurrency: true`.

13. **Zero Implemented User Management, Auth, RBAC & Tenant Middleware Layer**
    - `middlewares/`, `routes/`, and `controllers/` contain **zero** JWT/session verification, **zero** tenant-context extraction, **zero** IP-policy enforcement, **zero** RBAC evaluation middleware, and **zero** user/membership/delegation endpoints.

---

### 4.3 Schema, Indexing & Data Integrity Shortcomings

14. **Missing `required: true` on Critical Foreign Keys Across Core Models**
    - `StaffAccessModel` (`tenantId`, `membershipId`, `grantedBy`), `UserPositionModel` (`tenantId`, `personId`, `organizationUnitId`), `DelegationModel` (`tenantId`), `ActiveSessionModel` (`tenantId`, `userId`, `membershipId`, `sid`, `expiresAt`), `PlatformSessionModel` (`userId`, `sid`, `expiresAt`), `IPModel` (`tenantId`, `address`), `AuditLogModel` (`action`, `entityType`), `StudentModel` (`tenantId`, `personId`), `StudentIdentifierModel` (`tenantId`, `studentId`, `studentNumber`), `StudentProgramEnrollmentModel` (`tenantId`, `studentId`, `enrollmentNumber`, `programId`), `NotificationModel` (`tenantId`, `recipientMembershipId`) all omit `required: true` on core relational identifiers.

15. **Unprotected Unique Indexes Collide on `null` / `undefined`**
    - `ActiveSessionModel` (`sid`), `PlatformSessionModel` (`sid`), `ImportBatchModel` (`{ tenantId, idempotencyKey }`), `NotificationModel` (`{ tenantId, idempotencyKey }`), `StudentIdentifierModel` (`{ tenantId, studentNumber }`), and `StudentProgramEnrollmentModel` (`{ tenantId, enrollmentNumber }`) have `unique: true` **without** `required: true` or `partialFilterExpression`. Two documents omitting `idempotencyKey` or `sid` in the same tenant will throw `E11000`.

16. **Status & Type Fields Missing `enum` Constraints (Violating Documented Convention)**
    - Despite `models/README.md` stating lifecycle fields use closed enums, several non-`status` lifecycle/type fields lack `enum`:
      - `ActiveSessionModel.portal` (comment: `student, staff`) and `authenticationMethod` (comment: `password, sso`).
      - `IPModel.action` (comment: `deny, allow`).
      - `AuditLogModel.actorType` (`user, system, integration`), `portal` (`student, staff, system`), `outcome` (`success, failure, denied`).
      - `NotificationModel.channel` (`in_app, email, sms`).
      - `ImportBatchModel.mode` (`create, update, upsert`) and `ImportRowModel.action` (`create, update, skip, review`).

17. **`OrganizationUnitModel` Unique Index Blocks Re-Using Names of Inactive Units**
    - **Location:** [models/OrganizationUnit/OrganizationUnitModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/OrganizationUnit/OrganizationUnitModel.js#L39-L45)
    - Despite being named `uniq_active_sibling_name`, the index `{ tenantId: 1, parentId: 1, "name.en": 1 }` has **no** `partialFilterExpression: { status: "active" }`. Archiving an old unit permanently blocks creating a replacement unit with the same name under the same parent.

18. **Missing `optimisticConcurrency: true` on Mutable RBAC Models**
    - `GroupModel`, `PermissionModel`, `PermissionCategoryModel`, and `DelegationModel` omit `optimisticConcurrency: true`, risking silent lost updates when two admins concurrently edit `GroupModel.lstOfPrms` or two actors concurrently approve/revoke a `DelegationModel`.

---

### 4.4 Operational, Security & Audit Shortcomings

19. **Duplicated Session Schemas & Missing Device Metadata on `ActiveSessionModel`**
    - `ActiveSessionModel` and `PlatformSessionModel` duplicate ~13 fields, yet `ActiveSessionModel` is missing `deviceType`, `browserName`, `operatingSystem`, the `{ userId, tokenFamilyId }` index (needed for refresh-token reuse detection), and the `{ tenantId, userId, revokedAt, expiresAt, lastSeenAt }` index (needed for active-device listing).

20. **`IPModel` Cannot Express CIDR Subnets or Platform-Wide Rules Safely**
    - **Location:** [models/IP/IPModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/IP/IPModel.js)
    - `address` is matched as a plain `String`—no CIDR support (`10.0.0.0/8`), no IPv4/IPv6 normalization, and `action` defaults to `"deny"` without an enum.

21. **`AuditLogModel` Lacks Immutability Enforcement, Actor Indexes & Structured Diffs**
    - **Location:** [models/Audit/AuditLogModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/Audit/AuditLogModel.js)
    - Has `optimisticConcurrency: true` (contradicting append-only intent), no Mongoose middleware blocking `update*`/`delete*`, no index on `actorId`, `actingForId`, `delegationId`, or `requestId`, and stores changes as unstructured prose `details: String` rather than sanitized structured `before`/`after` snapshots or tamper-evident hash chains.

22. **`ImportExecutorService` Lacks Transactions, Audit Logs & User/Access Import Targets**
    - **Location:** [services/ImportExecutor/importExecutorService.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/services/ImportExecutor/importExecutorService.js)
    - Compensating delete cleanup cannot revert updates on existing documents (`matched`/`updated`), writes zero `AuditLogModel` events, uses `externalId` alone without pairing `sourceSystem` in queries (lines 50, 91, 95, 149—violating `models/README.md:954-955` which explicitly requires treating `sourceSystem + externalId` as a pair!), and cannot import `UserModel`/`TenantMembershipModel`/`StaffAccessModel`.

---

## 5. Detailed Improvement Proposals & Implementation Blueprint

### 5.1 Immediate Bug Fixes (Broken Models, Indexes, Controllers & Tests)

| Target | Exact Fix |
| :--- | :--- |
| [PersonModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/Person/PersonModel.js#L8) | Change `new Schema(` to `new mongoose.Schema(`. Align `id_number` & `dateOfBirth` optionality vs import/test requirements (either supply them in `importExecutorService` + `model-design.test.js` or make them conditional at controller layer if external/partial person records are allowed). |
| [StudentEnrollmentGroupModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/StudentEnrollmentGroup/StudentEnrollmentGroupModel.js) | Add `code: { type: String, required: true, trim: true, lowercase: true }` to `studentEnrollmentGroupSchema` so the `{ tenantId: 1, code: 1 }` unique index works as designed in `models/README.md:501` and `tests/model-design.test.js:1906`. |
| [StudyModeModel.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/StudyMode/StudyModeModel.js) | Add `code: { type: String, required: true, trim: true, lowercase: true }` to `studyModeSchema` so `{ tenantId: 1, code: 1 }` works as tested in `tests/model-design.test.js:2235`. |
| [models/index.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/models/index.js) & [tests/model-design.test.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/tests/model-design.test.js#L103) | Either remove boilerplate `ProductModel` (and `ProductController` / `productRoutes.js`) from the LMS repo, OR update `tests/model-design.test.js` to assert `55` models explicitly. |
| [OrganizationController.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/controllers/OrganizationController/OrganizationController.js) & [LanguageTranslate1.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/utils/Language/LanguageTranslate1.js/LanguageTranslate1.js) | Convert `LanguageTranslate1.js` to CommonJS (`module.exports`), fix typo/undefined variables (`lang`, `Fields`, duplicate `Message_en`), import it into `OrganizationController.js`, fix `const LANGUAGES = ["en", "am"]`, avoid mutating `const name`, fix `typeof parsedDescription !== "object"`, read `parsedDescription[lang]`, validate `isBranch`/`parentOrg`, and actually persist `OrganizationModel.create(...)` + write `AuditLogModel`. |
| [importExecutorService.js](file:///home/mebrat/AASTU-WORKSPACE/LMS/AAPOLICE-LMS/serverlist/services/ImportExecutor/importExecutorService.js) | Query provenance by `{ tenantId, sourceSystem, externalId }` as a strict pair (not `externalId` alone), pass `id_number` & `dateOfBirth` when creating `PersonModel`, remove dead `personData` helper, wrap each row (or batch chunk) in `mongoose.startSession()` + `withTransaction()`, and emit `AuditLogModel` records. |

---

### 5.2 Authentication, Token Recovery, MFA & SSO Architecture

To close the authentication lifecycle gaps without bloating `UserModel`, re-introduce three focused, security-hardened models:

1. **`AccountTokenModel` (One-Time Security Tokens)**
   - **Fields:** `userId` (`required`), `purpose` (`enum: ["email_verify", "password_reset", "account_activation", "invite"]`, `required`), `tokenHash` (`String`, SHA-256 of high-entropy random token, `unique: true`, `select: false`), `expiresAt` (`Date`, TTL index `expireAfterSeconds: 0`), `consumedAt` (`Date`), `requestedIpHash`, `createdBy`.
   - **Why:** Guarantees single-use, time-bounded, hashed tokens for onboarding invitations (critical when `Person`/`UserPosition` is imported before login exists!) and self-service password reset.

2. **`MfaFactorModel` (Multi-Factor Authentication)**
   - **Fields:** `userId` (`required`), `type` (`enum: ["totp", "email_otp", "backup_codes"]`), `secretEncrypted` (`String`, envelope-encrypted, `select: false`), `keyVersion` (`String`), `status` (`enum: ["pending", "active", "revoked"]`), `verifiedAt`, `lastUsedAt`.
   - **UserModel additions:** Add `mfaRequired: { type: String, enum: ["yes", "no"], default: "no" }` and enforce MFA step-up whenever `User.isSuperAdmin === "yes"` or a staff user invokes a `Permission.isSensitivePermission === "yes"` action!
   - **Password Lifecycle additions on `UserModel`:**
     - Expand `UserModel.status` enum to `["pending_activation", "active", "suspended", "inactive"]`.
     - Add `passwordHistoryHashes: { type: [String], select: false, default: [] }` (bounded to last 5 hashes) and `passwordExpiresAt: Date` for institutional compliance.

3. **`AuthenticationIdentityModel` (SSO / OIDC / SAML / National ID Federation)**
   - **Fields:** `userId` (`required`), `provider` (`String`, e.g., `"google"`, `"azure_ad"`, `"keycloak"`), `providerSubjectId` (`String`, `required`), `tenantId` (`ObjectId`, optional for tenant-bound SAML/OIDC), `emailAtLink`, `status` (`"active" | "revoked"`), `lastAuthenticatedAt`.
   - **Unique Index:** `{ provider: 1, providerSubjectId: 1 }` (with optional `tenantId` scoping for enterprise SAML).
   - **Why:** Backs `ActiveSessionModel.authenticationMethod: "sso"` cleanly.

---

### 5.3 Multi-Tenant RBAC, Scoped Groups & Hierarchical Unit Resolution

1. **Make `GroupModel` Tenant-Aware (`tenantId` + `scope`)**
   - Add `scope: { type: String, enum: ["system", "tenant"], default: "tenant" }` and `tenantId: { type: ObjectId, ref: "OrganizationModel", default: null }`.
   - Add `code: { type: String, trim: true, lowercase: true, required: true }` and unique index `{ scope: 1, tenantId: 1, code: 1 }`.
   - Enable `optimisticConcurrency: true`.
   - **Result:** System-wide default templates (`scope: "system"`, read-only to tenants) coexist safely alongside tenant-owned custom groups (`scope: "tenant", tenantId`), eliminating cross-tenant permission tampering.

2. **Fix `StaffAccessModel` History & Add Explicit Revocation Metadata**
   - Replace the unconditional unique index `{ tenantId: 1, membershipId: 1, organizationUnitId: 1 }` with a **partial unique index**:
     ```js
     staffAccessSchema.index(
       { tenantId: 1, membershipId: 1, organizationUnitId: 1 },
       { unique: true, partialFilterExpression: { status: "active" } }
     );
     ```
   - Add `revokedBy`, `revokedAt`, `revocationReason` (matching `DelegationModel` & `ActiveSessionModel`) and mark `tenantId`, `membershipId`, `grantedBy` as `required: true`.
   - **Result:** Multiple historical `revoked` grants can be preserved for full auditability while strictly enforcing **one `active` grant per `(tenantId, membershipId, organizationUnitId)`**.

3. **Materialized Path (`ancestors[]`) on `OrganizationUnitModel` for O(1) Subtree Authorization**
   - Add `ancestors: [{ type: mongoose.Schema.Types.ObjectId, ref: "OrganizationUnitModel" }]` (and `depth: Number`) to `OrganizationUnitModel`, maintained atomically when creating or reparenting units (with cycle detection!).
   - **Why:** To check whether a user's `StaffAccess` (with `includeDescendants: true` on `staffAccess.organizationUnitId`) covers `targetUnitId`, the RBAC evaluator simply checks:
     `targetUnit._id.equals(grant.organizationUnitId) || targetUnit.ancestors.includes(grant.organizationUnitId)`.
     Zero recursive DB queries!

4. **Cross-Tenant Safe `PersonModel` Matching & Normalized Contacts**
   - Keep `PersonModel` globally unique by `email` and `id_number`, **but** implement a dedicated **Identity Resolution Service**:
     - When Tenant B imports/creates a `Person` whose `email` or `id_number` already exists in Tenant A, **never** expose Tenant A's `Person` fields automatically and **never** overwrite them.
     - Instead, stage a `PendingIdentityMatch` / reconciliation step requiring cryptographic/OTP email confirmation or verified HR/Registrar reconciliation before appending `Tenant B` to `Person.tenantIds[]` and creating Tenant B's `TenantMembershipModel`.
   - Normalize phone numbers (`phones: [{ number, isPrimary, verifiedAt }]` in E.164 format) and move `Person.signature` from inline Base64 on `PersonModel` to encrypted/access-controlled object storage (or a dedicated `PersonSignatureModel` / private path) so `PersonModel` documents stay lightweight.

---

### 5.4 Unified & Auditable Delegation Engine

1. **Unify `UserPositionModel` Inline Delegate & `DelegationModel`**
   - Remove the unlinked `temporaryDelegateAssigned` / `delegated_personnel` pair from `UserPositionModel` (or replace it with a single read-only cache reference `activeDelegationId: ObjectId -> DelegationModel` maintained exclusively by the Delegation Service).
   - Standardize identity references in `DelegationModel`: store `delegatorMembershipId` and `delegateeMembershipId` (`ref: "TenantMembershipModel"`) alongside `delegator`/`delegatee` (`UserModel`) so membership suspension (`TenantMembership.status = "inactive"`) immediately blocks delegated authority.
   - Add `includeDescendants: { type: Boolean, default: false }` and `optimisticConcurrency: true` to `DelegationModel`.
   - Add a partial unique index on `{ tenantId: 1, fromPosition: 1, delegatee: 1 }` with `partialFilterExpression: { status: "active" }` to prevent duplicate concurrent active delegations.

2. **Runtime Dynamic Intersection & Cascading Invalidation**
   - When evaluating a `DelegationModel` at request time, the RBAC service must enforce **all** of:
     1. `delegation.status === "active"` AND `startDate <= now && (!endDate || now <= endDate)`.
     2. `fromPosition.status === "active"` AND within `fromPosition.startDate..endDate`.
     3. Both `delegatorMembership` and `delegateeMembership` are `"active"` in the same `tenantId`.
     4. **Dynamic Intersection:** The requested permission is in `delegation.permissionIds` **AND** is still in the delegator's *current* effective `StaffAccess` permissions for `delegation.organizationUnitId` (preventing stale/escalated delegations if the delegator was demoted!).
   - Block **cascaded** (`A -> B -> C`) and **circular** (`A -> B -> A`) delegations in the service layer (note `utils/Language/responseLang.js` already has `cascaded_delegation` and `circular_delegation` messages ready for this!).
   - Run a scheduled background job (`node-cron` is already in `package.json`!) to transition expired `DelegationModel` (`endDate < now`) and `UserPositionModel` (`endDate < now` -> `"expired"`) and write `AuditLogModel` system events.

---

### 5.5 Schema Hardening, Safe Partial Indexes & Immutability Guards

Apply the following uniform hardening across all 55 models:

1. **Add `partialFilterExpression` to All Optional Unique Indexes:**
   - `ActiveSessionModel`: `{ sid: 1 }` -> `required: true` + unique.
   - `PlatformSessionModel`: `{ sid: 1 }` -> `required: true` + unique.
   - `ImportBatchModel`: `{ tenantId: 1, idempotencyKey: 1 }` -> `partialFilterExpression: { idempotencyKey: { $type: "string" } }`.
   - `NotificationModel`: `{ tenantId: 1, idempotencyKey: 1 }` -> `partialFilterExpression: { idempotencyKey: { $type: "string" } }`.
   - `OrganizationUnitModel` (`uniq_active_sibling_name`): `{ tenantId: 1, parentId: 1, "name.en": 1 }` -> `partialFilterExpression: { status: "active" }`.
2. **Add Closed `enum`s to All String-Typed State/Category Fields:**
   - `ActiveSessionModel`: `portal` (`["student", "staff"]`), `authenticationMethod` (`["password", "sso"]`).
   - `IPModel`: `action` (`["allow", "deny"]`).
   - `AuditLogModel`: `actorType` (`["user", "system", "integration"]`), `portal` (`["student", "staff", "system"]`), `outcome` (`["success", "failure", "denied"]`).
   - `NotificationModel`: `channel` (`["in_app", "email", "sms"]`).
   - `ImportBatchModel`: `mode` (`["create", "update", "upsert"]`).
   - `ImportRowModel`: `action` (`["create", "update", "skip", "review"]`).
3. **Add `required: true` on Mandatory Tenant & Relational Keys:**
   - Enforce `required: true` on `tenantId` in every tenant-owned model, and on primary FKs (`membershipId` in `StaffAccess`, `userId` in `ActiveSession`/`PlatformSession`, `personId` in `UserModel`/`StudentModel`/`UserPositionModel`, `studentId` in `StudentIdentifier`/`StudentProgramEnrollment`, etc.).
4. **Enable `optimisticConcurrency: true` Everywhere Mutable:**
   - Add `optimisticConcurrency: true` to `GroupModel`, `PermissionModel`, `PermissionCategoryModel`, and `DelegationModel`.

---

### 5.6 Unified Session, CIDR IP Policy & Append-Only Audit Pipeline

1. **Align `ActiveSessionModel` with `PlatformSessionModel` (or Extract a Shared Base Schema)**
   - Add `deviceType`, `browserName`, `operatingSystem`, `{ tenantId: 1, userId: 1, revokedAt: 1, expiresAt: 1, lastSeenAt: -1 }`, and `{ userId: 1, tokenFamilyId: 1 }` to `ActiveSessionModel` so both tenant users and platform admins get identical Gmail-style device management and token-reuse detection.
   - Build a single `SessionService` handling JWT signing (`sid`, `sv`, `tenantId`, `portal`), throttled `lastSeenAt` updates (e.g., once per 5 minutes to avoid write amplification), refresh token rotation + family revocation, and `securityVersion` bump on password change / role revocation / "Sign out all devices".

2. **Upgrade `IPModel` to CIDR + Scope-Aware Network Policy**
   - Add `scope: { type: String, enum: ["platform", "tenant"], default: "tenant" }`, `cidr` / canonicalized IP representation (`ipaddr.js` or native IPv4/IPv6 CIDR parser), and `priority` (`Number`).
   - Enforce `allow`-list precedence vs `deny`-list evaluation in Express middleware before authentication routes.

3. **Harden `AuditLogModel` as a True Append-Only Compliance Log**
   - Remove `optimisticConcurrency: true` from `AuditLogModel` and attach Mongoose `pre(["updateOne", "findOneAndUpdate", "deleteOne", "deleteMany", "findOneAndDelete"])` hooks that throw an error to block in-app mutation/deletion.
   - Add indexes on `{ scope: 1, tenantId: 1, actorId: 1, occurredAt: -1 }`, `{ requestId: 1 }`, and `{ delegationId: 1, occurredAt: -1 }`.
   - Add optional sanitized `changes: [{ field, oldValue, newValue }]` (explicitly excluding `passwordHash`, `refreshTokenHash`, `secretReference`, `apiKeyHash`, `verificationTokenEncrypted`) so compliance audits are machine-queryable rather than prose-only.

4. **Implement Core User Management Middleware & Controller Stack**
   - `middlewares/authenticate.js`: Verifies JWT + `Session` active/unrevoked/unexpired + `User.securityVersion` + `User.status`.
   - `middlewares/enforceIpPolicy.js`: Checks `IPModel` rules for platform/tenant.
   - `middlewares/resolveTenant.js`: Derives `tenantId` solely from verified session/header validated against `TenantMembershipModel` (never from raw request body).
   - `middlewares/authorize.js`: Implements the Section 3.4 permission & delegation resolution algorithm, injecting `req.authContext` (`actorId`, `membershipId`, `actingForId`, `delegationId`, `effectivePermissionsByUnit`) and automatically emitting `AuditLogModel` entries on denied or sensitive actions.

---

### 5.7 Prioritized Remediation Roadmap

| Priority | Phase | Concrete Deliverables |
| :--- | :--- | :--- |
| **P0 (Immediate)** | **Fix Broken Code & Indexes** | Fix `new mongoose.Schema` in `PersonModel.js`; add `code` field to `StudyModeModel.js` & `StudentEnrollmentGroupModel.js`; fix `OrganizationController.js` & `LanguageTranslate1.js`; fix `importExecutorService.js` (`id_number`, `dateOfBirth`, `sourceSystem+externalId` pair, transactions); align 54 vs 55 test assertion and remove/isolate `ProductModel`. |
| **P1 (Foundation)** | **Schema & Index Hardening** | Make `GroupModel` tenant-scoped (`scope`, `tenantId`, `code`); convert `StaffAccessModel` & `OrganizationUnitModel` unique indexes to `partialFilterExpression: { status: "active" }`; add `ancestors[]` to `OrganizationUnitModel`; add partial filters on optional `idempotencyKey`/`sid` indexes; close all missing `enum`s; add `AccountTokenModel`, `MfaFactorModel`, `AuthenticationIdentityModel`. |
| **P2 (Security Core)** | **Auth, Session & RBAC Middleware** | Implement `AuthController` (login, forced password change, reset, MFA, device list, selective/global logout), `SessionService`, `RbacEvaluatorService`, `authenticate` / `resolveTenant` / `authorize` / `enforceIpPolicy` middlewares, and immutable `AuditLogService`. |
| **P3 (Governance)** | **Unified Delegation & Cron Lifecycle** | Unify `DelegationModel` and `UserPositionModel` delegate tracking; enforce dynamic permission intersection + anti-cascade/anti-cycle checks; add `node-cron` jobs to expire dated positions/delegations/memberships and write system audit events. |
| **P4 (Scale & Operations)** | **User/Access Importers & Full Test Coverage** | Add `users` and `staff_access` targets to `ImportExecutorService` with cross-tenant person-reconciliation workflow; write integration tests covering multi-tenant isolation, RBAC unit inheritance, delegation revocation, refresh token reuse detection, and audit logging. |
