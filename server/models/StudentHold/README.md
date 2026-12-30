# StudentHoldModel

A block on chosen services for a student until something is settled, such as an unpaid bill or an unreturned library book.

## Who uses it and when

- **An office** or **an automatic job** places it.
- **Registration, document, graduation and housing services** check for it before acting.
- **The responsible office** releases it or allows an exception.

## Example

```js
{ studentId: abebeStudent, holdType: "financial", reason: { en: "Unpaid invoice INV-2026-00412", am: "ያልተከፈለ ደረሰኝ" },
  blockedServices: ["term_registration", "document_issuance"], source: { subjectType: "StudentInvoiceModel", subjectId: inv412 },
  responsibleUnitId: financeOffice, effectiveFrom: "2026-10-01",
  waivers: [ { services: ["term_registration"], validUntil: "2026-10-05" } ], status: "active" }
```
Until 5 October Abebe can register, but he cannot get a transcript.

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Controllers take it from the signed-in session, never from the request body, and filter every query by it. |
| `studentId` | id of [StudentModel](../Student/README.md) |  |  | The student. |
| `enrollmentId` | id of [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) |  |  | Only this program. Empty means all of the student's programs. |
| `holdType` | `financial` \| `academic` \| `disciplinary` \| `library` \| `housing` \| `document` \| `administrative` \| `other` |  |  | Why it exists. |
| `reason` | Amharic + English text |  |  | Explanation **shown to the student**. |
| `internalNote` | text (hidden from queries by default) |  |  | Note for staff. **Hidden** from normal queries. |
| `blockedServices[]` | list of: `term_registration` \| `course_selection` \| `add_drop` \| `grade_viewing` \| `document_issuance` \| `graduation` \| `housing` |  |  | What the student cannot do. |
| `source` | object, see below |  |  | The record that caused it. |
| `responsibleUnitId` | id of [OrganizationUnitModel](../OrganizationUnit/README.md) |  |  | Office that placed it and can release it. |
| `placedAt` | date |  |  | When it was placed. |
| `placedBy` | id of [UserModel](../User/README.md) |  |  | Who placed it. |
| `effectiveFrom` | date |  |  | In force from this time. |
| `effectiveUntil` | date |  |  | No longer in force from this time. Empty means until released. |
| `waivers[]` | list of objects, see below |  |  | Temporary exceptions. |
| `release` | object, see below |  |  | How it ended. |
| `status` | `active` \| `released` \| `cancelled` |  | `active` | See Lifecycle. |
| `sourceSystem` | text |  |  | Name of the outside system or spreadsheet source the record was imported from. Empty for records created in the app. |
| `externalId` | text |  |  | The id this record has in `sourceSystem`. Lets a repeated import find the same record instead of creating a duplicate. |
| `importBatchId` | id of [ImportBatchModel](../ImportBatch/README.md) |  |  | The Excel import run that created the record. Empty when it was created in the app. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

### `source`

The record that caused it. Missing for a hold placed by hand.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `subjectType` | `StudentInvoiceModel` \| `StudentAcademicStandingModel` \| `DisciplinaryCaseModel` \| `HousingAllocationModel` |  |  | Name of its model. |
| `subjectId` | id of the model named in `source.subjectType` |  |  | Its id. |

### `waivers[]`

Temporary exceptions. The hold stays.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `services[]` | list of: `term_registration` \| `course_selection` \| `add_drop` \| `grade_viewing` \| `document_issuance` \| `graduation` \| `housing` |  |  | Services allowed. |
| `validFrom` | date |  |  | From. |
| `validUntil` | date |  |  | Until. |
| `reason` | Amharic + English text |  |  | Why. |
| `grantedBy` | id of [UserModel](../User/README.md) |  |  | Who allowed it. |
| `grantedAt` | date |  |  | When. |

### `release`

How it ended. Also filled when it is cancelled.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `releasedAt` | date |  |  | When. |
| `releasedBy` | id of [UserModel](../User/README.md) |  |  | Who. |
| `note` | Amharic + English text |  |  | Remark. |

## Lifecycle

`active` → `released` (settled) or `cancelled` (placed by mistake). There is no "expired" status.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `studentId`, `status` | Lookup | Is this student blocked? |
| `tenantId`, `enrollmentId`, `status` | Lookup | Holds of one program. |
| `tenantId`, `responsibleUnitId`, `holdType`, `status` | Lookup | Holds of an office. |
| `tenantId`, `source.subjectType`, `source.subjectId`, `holdType` | **Unique**, only when `status` is `active` and `source.subjectId` is set | A repeated job cannot place the same automatic hold twice. |
| `tenantId`, `sourceSystem`, `externalId` | **Unique**, only when `sourceSystem` is set and `externalId` is set | Within one tenant, no two records may have the same `sourceSystem` + `externalId`. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `studentId` | [StudentModel](../Student/README.md) |
| `enrollmentId` | [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) |
| `responsibleUnitId` | [OrganizationUnitModel](../OrganizationUnit/README.md) |
| `placedBy` | [UserModel](../User/README.md) |
| `waivers[].grantedBy` | [UserModel](../User/README.md) |
| `release.releasedBy` | [UserModel](../User/README.md) |
| `importBatchId` | [ImportBatchModel](../ImportBatch/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [GraduationApplicationModel](../GraduationApplication/README.md) | `clearances[].holdId` |
| [DocumentIssuanceRequestModel](../DocumentIssuanceRequest/README.md) | `eligibility.blockingHoldIds[]` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

A service is blocked when **all** of these are true:
1. `status` is `active`
2. now is between `effectiveFrom` and `effectiveUntil`
3. the service is in `blockedServices`
4. no waiver covers the service now

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 10 standing credits and graduation](../designs/BATCH_10_STANDING_CREDITS_AND_GRADUATION.md)
