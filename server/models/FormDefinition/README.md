# FormDefinitionModel

One version of a form that administrators design themselves: its questions, choices and limits. Registration campaigns and requests use it to ask for extra information without a programmer.

## Who uses it and when

- **Tenant admin** designs and publishes the form.
- **RegistrationCampaign windows** attach a form version for students to fill in.
- **The form screen** draws the questions from `fields`.

## Example

```js
{ code: "late_registration_reason", version: 1, status: "published",
  fields: [
    { key: "reason", type: "select", required: true, label: { en: "Why are you late?", am: "ለምን ዘገዩ?" },
      options: [{ value: "illness", label: { en: "Illness", am: "ሕመም" } },
                { value: "travel",  label: { en: "Travel",  am: "ጉዞ" } }] },
    { key: "evidence", type: "file", label: { en: "Evidence", am: "ማስረጃ" },
      constraints: { allowedMimeTypes: ["application/pdf"], maximumFiles: 2 } } ] }
```

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) |  |  | The university. |
| `code` | text (lowercased) |  |  | Stable name of the form. All its versions share it. |
| `version` | number |  | `1` | Version number, starting at 1. |
| `name` | Amharic + English text | yes |  | Title of the form. |
| `description` | Amharic + English text |  |  | Text shown above the questions. |
| `fields[]` | list of objects, see below |  |  | The questions, in the order shown. |
| `previousVersionId` | id of [FormDefinitionModel](../FormDefinition/README.md) |  |  | The version this one replaces. |
| `status` | `draft` \| `published` \| `retired` |  | `draft` | `draft` can be edited, `published` can be filled in, `retired` takes no new answers. |
| `publishedAt` | date |  |  | When it was published. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

### `fields[]`

The questions, in the order shown.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `key` | text (lowercased) |  |  | Stable name of the question. Answers are matched by it. Stored in lowercase. |
| `label` | Amharic + English text | yes |  | The question as people read it. |
| `helpText` | Amharic + English text |  |  | Hint shown beside it. |
| `type` | `text` \| `description` \| `number` \| `date` \| `boolean` \| `select` \| `multiselect` \| `file` |  | `text` | Kind of question. `description` only shows text and takes no answer. |
| `required` | true/false |  | `false` | Whether an answer is needed. |
| `options[]` | list of objects, see below |  |  | Choices, used only by `select` and `multiselect`. |
| `constraints` | object, see below |  |  | Limits on the answer. |

### `fields[].options[]`

Choices, used only by `select` and `multiselect`.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `value` | text |  |  | Stored value of the choice. |
| `label` | Amharic + English text | yes |  | What people see. |

### `fields[].constraints`

Limits on the answer. Fill in only those that suit the question type.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `minimumLength` | number |  |  | Shortest text allowed. |
| `maximumLength` | number |  |  | Longest text allowed. |
| `minimumNumber` | number |  |  | Smallest number. |
| `maximumNumber` | number |  |  | Largest number. |
| `earliestDate` | date |  |  | Earliest date. |
| `latestDate` | date |  |  | Latest date. |
| `allowedMimeTypes[]` | list of: text |  |  | File types accepted, such as `application/pdf`. |
| `maximumFileSizeBytes` | number |  |  | Largest file size in bytes. |
| `maximumFiles` | number |  |  | Most files for this question. |

## Lifecycle

`draft` → `published` → `retired`. A published form must not change, because submissions refer to it. To change a question, copy it to a new version with `previousVersionId` set.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `code`, `status`, `version` | Lookup | Finds the newest published version of a form. |
| `tenantId`, `code`, `version` | **Unique** | A version number is used once per form. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `previousVersionId` | [FormDefinitionModel](../FormDefinition/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [PathwayChoiceWindowModel](../PathwayChoiceWindow/README.md) | `formDefinitionId` |
| [FormDefinitionModel](../FormDefinition/README.md) | `previousVersionId` |
| [FormSubmissionModel](../FormSubmission/README.md) | `definitionId` |
| [RegistrationCampaignModel](../RegistrationCampaign/README.md) | `windows[].formDefinitionId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Question keys must not repeat inside one form.
- `select` and `multiselect` need `options`; other types must not have any.
- The server must check answers against `constraints`. Mongoose does not.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 03 registration campaigns](../designs/BATCH_03_REGISTRATION_CAMPAIGNS.md)
