# QuestionTypeModel

The kinds of questions the system can show and mark: multiple choice, true/false, fill in the blank, essay and so on. A small list, mostly maintained by developers.

## Who uses it and when

- **Developers** add built-in types together with the code that shows and marks them.
- **A university** can add its own types, for manual marking only.
- **Question** points to it.

## Example

```js
{ code: "multiple_choice", name: { en: "Multiple choice", am: "ብዙ ምርጫ" }, responseShape: "option_ids",
  gradingModes: ["automatic"], supportsPartialCredit: "yes", graderAdapter: "option_match", status: "active" }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) |  |  | Empty for built-in types. Filled for a university's own type. |
| `code` | text (lowercased) |  |  | Stable short name. Planned codes: single_choice, multiple_choice, true_false, fill_blank, short_answer, essay, workout, description, custom. |
| `name` | Amharic + English text | yes |  | Name shown to instructors. |
| `description` | Amharic + English text |  |  | When to use it. |
| `responseShape` | `option_ids` \| `boolean` \| `blanks` \| `text` \| `text_and_files` \| `files` \| `none` |  |  | Form of the student's answer. It decides which field of StudentAssessmentResponse is used. |
| `gradingModes[]` | list of: `automatic` \| `manual` |  |  | Ways it can be marked. |
| `supportsPartialCredit` | `yes` \| `no` |  | `no` | Whether part of the marks can be given. |
| `rendererAdapter` | text |  |  | Name of the program part that shows it. |
| `graderAdapter` | text |  |  | Name of the program part that marks it. |
| `configVersion` | number |  | `1` | Version of the settings format. |
| `status` | `active` \| `deprecated` |  | `active` | `deprecated` types stay on old questions but are not offered for new ones. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

## Lifecycle

`active` → `deprecated`. Never delete a type that questions use.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `code` | **Unique** | A code exists once among built-in types, and once per university. |
| `tenantId`, `status` | Lookup | Makes it fast to find records by `status`. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [QuestionModel](../Question/README.md) | `questionTypeId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Find types with `tenantId` empty **or** equal to the current university.
- A university's own type may only use `manual` marking.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 08b question banks and assessments](../designs/BATCH_08B_QUESTION_BANKS_AND_ASSESSMENTS.md)
