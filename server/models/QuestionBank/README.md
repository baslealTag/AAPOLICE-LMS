# QuestionBankModel

A collection of reusable questions belonging to a department, with rules about who may use it. Each teacher also has a private one for their own questions.

## Who uses it and when

- **A department** owns it.
- **Instructors** with access add questions and use them in assessments. Their own new questions go in their private bank.

## Example

```js
{ code: "math201_bank", name: { en: "MATH201 questions", am: "የMATH201 ጥያቄዎች" }, ownerUnitId: mathematicsDept,
  courseIds: [math201], access: [ { userPositionId: hanaLecturer, role: "owner" } ], shareWithUnit: "yes", status: "active" }
```
Questions point to it with `bankId`.

A teacher's private bank:

```js
{ code: "private_<id of hanaLecturer>", name: { en: "Hana's questions", am: "የሃና ጥያቄዎች" }, ownerUnitId: mathematicsDept,
  access: [ { userPositionId: hanaLecturer, role: "owner" } ], shareWithUnit: "no", status: "active" }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Controllers take it from the signed-in session, never from the request body, and filter every query by it. |
| `code` | text (lowercased) |  |  | Short name. Stored in lowercase. |
| `name` | Amharic + English text | yes |  | Name. |
| `description` | Amharic + English text |  |  | Optional notes. |
| `ownerUnitId` | id of [OrganizationUnitModel](../OrganizationUnit/README.md) |  |  | Department that owns it. |
| `courseIds[]` | list of: id of [CourseModel](../Course/README.md) |  |  | Courses it is meant for. Empty means any course of the department. |
| `access[]` | list of objects, see below |  |  | Staff with rights to this bank. |
| `shareWithUnit` | `yes` \| `no` |  | `no` | `yes` lets all teaching staff of the owning department **view** it. |
| `status` | `active` \| `archived` |  | `active` | `archived` banks are not offered for new assessments. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

### `access[]`

Staff with rights to this bank.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `userPositionId` | id of [UserPositionModel](../UserPosition/README.md) |  |  | The staff appointment. |
| `role` | `owner` \| `editor` \| `viewer` |  |  | `viewer` = read, `editor` = also change questions, `owner` = also manage access. |

## Lifecycle

`active` ↔ `archived`. Assessments already using its questions are not affected.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `code` | **Unique** | Each bank code exists once in a university. |
| `tenantId`, `ownerUnitId`, `status` | Lookup | Banks of a department. |
| `tenantId`, `courseIds` | Lookup | Banks for a course. |
| `tenantId`, `access.userPositionId` | Lookup | Banks someone has access to. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `ownerUnitId` | [OrganizationUnitModel](../OrganizationUnit/README.md) |
| `courseIds[]` | [CourseModel](../Course/README.md) |
| `access[].userPositionId` | [UserPositionModel](../UserPosition/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [QuestionModel](../Question/README.md) | `bankId` |
| [AssessmentVersionModel](../AssessmentVersion/README.md) | `sections[].items[].pool.bankId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Keep at least one `owner`. When a teacher leaves, the department names a new owner for their private bank.
- Create a teacher's private bank when they write their first question. Use the code `private_<userPositionId>`: the unique index on `code` then prevents a second one.
- A question written while building an exam also goes in the private bank, unless the teacher chooses another bank they can edit.
- Only people in `access` can open a private bank. Warn the owner before they set `shareWithUnit: "yes"`, because it shows every question in the bank.
- Students must never reach a bank; it leads to answer keys.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 08b question banks and assessments](../designs/BATCH_08B_QUESTION_BANKS_AND_ASSESSMENTS.md)
