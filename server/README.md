# Server Side

## Product API

This project includes a MongoDB-backed product CRUD API. Set `MONGODB_URI` in
the environment, then run `npm start`. The server listens on port `3000`
unless `PORT` is set.

Routes:

- `POST /api/products` creates a product (`name`, `sku`, and `price` required;
  `stock` defaults to `0`). Optional fields: `description`, `category`,
  `currency` (defaults to `USD`), and `isActive`.
- `GET /api/products` lists products. Supports `page`, `limit` (max 100),
  `category`, `isActive`, and `search` query parameters.
- `GET /api/products/:id` retrieves one product.
- `PATCH /api/products/:id` updates supplied product fields.
- `DELETE /api/products/:id` deletes a product and returns `204`.
- `GET /health` checks that the HTTP server is responding.

Example create request:

```http
POST /api/products
Content-Type: application/json

{"name":"Desk lamp","sku":"LAMP-001","price":29.99,"stock":12,"category":"Lighting"}
```

## Finance API

Routes under `/api/finance` run the money rules of
[batch 14](models/designs/BATCH_14_FINANCIAL_POLICIES_AND_COST_SHARING.md).

Before using them:

1. MongoDB 6.0 or later, running as a **replica set**. Transactions do not work
   on a standalone server.
2. Create the new indexes, then add the permissions:
   `MONGODB_URI=... node scripts/seedFinancePermissions.js <userId>`.
3. Add sign-in middleware before the finance routes in `server.js`. It must set
   `req.user = { id, tenantId }` from a verified session. Until then every
   finance request is answered with `401`.

Amounts are text with at most two decimals, such as `"1500.00"`. `POST /payments`,
`POST /sponsorships` and `POST /cost-sharing-accounts/:id/entries` need an
`Idempotency-Key` header.

| Route | Permission |
| --- | --- |
| `GET /policies`, `/fee-schedules`, `/invoices`, `/payments` and the other lists, each also with `/:id` | `view_finance` |
| `POST /policies`, `PATCH /policies/:id` | `manage_financial_policies` |
| `POST /policies/:id/publish`, `/retire` | `publish_financial_policies` |
| `POST /fee-schedules`, `PATCH /fee-schedules/:id` | `manage_fee_schedules` |
| `POST /fee-schedules/:id/publish`, `/retire` | `publish_fee_schedules` |
| `GET /term-registrations/:id/eligibility` | `view_finance` |
| `POST /term-registrations/:id/charges` | `issue_invoices` |
| `POST /term-registrations/:id/confirm` | `confirm_term_registrations`; with `waiverReason` also `waive_registration_payment` |
| `POST /invoices/:id/void` | `issue_invoices` |
| `POST /payments` | `record_payments` |
| `POST /payments/:id/confirm`, `/allocate` | `confirm_payments` |
| `POST /sponsors`, `PATCH /sponsors/:id`, `POST /sponsorships` | `manage_sponsors` |
| `POST /sponsorships/decision`, `/sponsorships/:id/end` | `approve_sponsorships` |
| `GET /sponsors/:id/statement`, `/enrollments/:id/transcript-clearance` | `view_finance` |
| `POST /payments/:id/reverse`, `/ledger/:id/reverse`, `/service-costs/:id/reverse` | `reverse_financial_records` |
| `POST /cost-sharing-accounts`, `/:id/agreement-decision`, `/:id/end-study` | `manage_cost_sharing` |
| `POST /policy-changes`, `/:id/decision`, `/:id/cancel` | `manage_cost_sharing`; to approve an exception also `approve_senior_policy_changes` |
| `POST /cost-sharing-accounts/:id/entries` | `adjust_cost_sharing` |
| `POST /service-choices`, `/service-choices/:id/decision`, `/service-costs/record-month` | `record_student_services` |
| `POST /allowances/:id/approve`, `/pay`, `/fail`, `/cancel` | `approve_allowances` |
| `POST /graduation-applications/:id/certificates` | `issue_certificates` |

Example: a sponsor pays 75% of tuition for two students in two semesters.

```http
POST /api/finance/sponsorships
Idempotency-Key: letter-2026-114

{"sponsorId":"...","enrollmentIds":["...","..."],
 "coverage":[{"category":"tuition","percent":75}],
 "academicTermIds":["...","..."]}
```

Use `academicYearIds`, or `validFrom` with `validUntil`, instead of
`academicTermIds` for whole years or dates.

To run the finance tests, set `LIMS_TEST_MONGOD` to a `mongod` program when it
is not on the path: `node --test tests/finance.test.js`.
