# TenantConnectionModel: fields that might confuse you

An agreement between two tenants to share specific data (courses, offerings, enrollments, user lookup).

## 1. Direction

`requesterTenantId` asks, `targetTenantId` approves (`approvedByTarget`). A connection does not automatically work in both directions.

## 2. `scopes`

What is shared, such as `courses:read`. Only listed scopes are allowed.

## 3. No `tenantId`

The connection belongs to both tenants, so it uses the two tenant fields instead.

## 4. Not registered

TenantConnectionModel is not in `models/index.js`, so it is not loaded with the other models and its indexes are not created by the catalog.
