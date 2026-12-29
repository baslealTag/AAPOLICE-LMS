# CertificateDecisionModel

One answer to "may this graduate receive this certificate?", refusals included. Records are only added. A later answer is a new record.

## Who uses it and when

- **The registrar** asks for a certificate and the system decides.
- **Auditors** read why it was given or refused.

## Example

```js
{ graduationApplicationId: hanaGraduation, certificateType: "degree_certificate", financialPolicyVersionId: regular1,
  academicEligibility: "eligible", payableBalance: "0.00", costSharingBalance: "56000.00",
  outcome: "refused", reasons: ["cost_sharing_unsettled"], decidedBy: registrar }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the service may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Taken from the signed-in session, never from the request body, and every query is filtered by it. |
| `studentId` | id of [StudentModel](../Student/README.md) | yes |  | The student. |
| `enrollmentId` | id of [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) | yes |  | The program enrollment. One student can have several. |
| `graduationApplicationId` | id of [GraduationApplicationModel](../GraduationApplication/README.md) | yes |  | The graduation. |
| `certificateType` | `temporary_certificate` \| `degree_certificate` | yes |  | Temporary or final. |
| `financialPolicyVersionId` | id of [FinancialPolicyVersionModel](../FinancialPolicyVersion/README.md) |  |  | Exact policy version used. |
| `academicEligibility` | `eligible` \| `not_eligible` | yes |  | From the degree audit and the approval only. |
| `payableBalance` | exact decimal | yes |  | Unpaid invoices at that moment. |
| `costSharingBalance` | exact decimal | yes |  | Cost-sharing debt at that moment. |
| `outcome` | `approved` \| `refused` | yes |  | The answer. |
| `reasons[]` | list of: text |  |  | Codes that explain a refusal, such as `cost_sharing_unsettled`. |
| `issuedDocumentId` | id of [IssuedDocumentModel](../IssuedDocument/README.md) |  |  | The certificate, when approved. |
| `decidedAt` | date |  | now | When. |
| `decidedBy` | id of [UserModel](../User/README.md) | yes |  | Who asked for it. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

## Lifecycle

None. A record is written once and cannot be changed or deleted through Mongoose.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `graduationApplicationId`, `decidedAt` | Lookup | Decisions of one graduation, newest first. |
| `tenantId`, `studentId`, `decidedAt` | Lookup | A student's decisions, newest first. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `studentId` | [StudentModel](../Student/README.md) |
| `enrollmentId` | [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) |
| `graduationApplicationId` | [GraduationApplicationModel](../GraduationApplication/README.md) |
| `financialPolicyVersionId` | [FinancialPolicyVersionModel](../FinancialPolicyVersion/README.md) |
| `issuedDocumentId` | [IssuedDocumentModel](../IssuedDocument/README.md) |
| `decidedBy` | [UserModel](../User/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Pointed to by**

No other model.

## Rules the schema does not enforce

The services in `services/Finance/` check these. Code that writes to the collection directly must check them too.

- The student, enrollment and graduation belong together and to the same tenant.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 14 financial policies and cost sharing](../designs/BATCH_14_FINANCIAL_POLICIES_AND_COST_SHARING.md)
