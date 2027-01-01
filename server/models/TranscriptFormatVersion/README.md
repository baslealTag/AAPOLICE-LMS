# TranscriptFormatVersionModel

One version of a transcript's body layout: columns, grouping, GPA lines and signature places.

## Who uses it and when

- **The registrar's office** designs and publishes it.
- **The document service** uses it to draw transcripts.

## Example

```js
{ code: "bsc_transcript", version: 2, previousVersionId: bscTranscript1, name: { en: "BSc transcript 2026", am: "የቢኤስሲ ትራንስክሪፕት 2026" },
  documentTypes: ["cumulative_transcript"], appliesToAdmissionFrom: "2026-09-01", language: "bilingual",
  columns: [ { field: "course_code", label: { en: "Code", am: "ኮድ" }, sequence: 1, widthPercent: 15 },
             { field: "grade", label: { en: "Grade", am: "ውጤት" }, sequence: 2, widthPercent: 10 } ],
  display: { groupBy: "term", termGpa: "yes" }, status: "published" }
```
Students admitted in 2016 still get version 1, which also shows the score.

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Controllers take it from the signed-in session, never from the request body, and filter every query by it. |
| `code` | text (lowercased) | yes |  | Short name of the layout, the same for all its versions. Stored in lowercase. |
| `version` | number |  | `1` | Version number, starting at 1. |
| `name` | Amharic + English text | yes |  | Name. |
| `description` | Amharic + English text |  |  | Notes. |
| `organizationUnitId` | id of [OrganizationUnitModel](../OrganizationUnit/README.md) |  |  | Unit it belongs to. |
| `documentTypes[]` | list of: text (lowercased) |  |  | Documents it is for. Empty means any transcript. |
| `programIds[]` | list of: id of [ProgramModel](../Program/README.md) |  |  | Only these programs. Empty means all. |
| `academicLevelIds[]` | list of: id of [AcademicLevelModel](../AcademicLevel/README.md) |  |  | Only these levels. Empty means all. |
| `cohortIds[]` | list of: id of [CohortModel](../Cohort/README.md) |  |  | Only these intakes. Empty means: use the admission dates. |
| `appliesToAdmissionFrom` | date |  |  | For students admitted from this date. |
| `appliesToAdmissionUntil` | date |  |  | Latest admission date it applies to. |
| `language` | `en` \| `am` \| `bilingual` |  | `en` | Language of the document. |
| `page` | object, see below |  |  | Paper settings. |
| `columns[]` | list of objects, see below |  |  | Columns of the course table. |
| `display` | object, see below |  |  | What else is printed. |
| `signatureBlocks[]` | list of objects, see below |  |  | Places for signatures. |
| `footnote` | Amharic + English text |  |  | Text at the bottom. |
| `renderer` | object, see below |  |  | Program part that draws it. |
| `previousVersionId` | id of [TranscriptFormatVersionModel](../TranscriptFormatVersion/README.md) | sometimes |  | The version before. Required when `version` is above 1, and refused on version 1. |
| `status` | `draft` \| `published` \| `retired` |  | `draft` | `draft`, `published` or `retired`. |
| `publishedAt` | date |  |  | When it was published. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

### `page`

Paper settings.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `size` | `a4` \| `a3` \| `letter` |  | `a4` | Paper size. |
| `orientation` | `portrait` \| `landscape` |  | `portrait` | Upright or sideways. |
| `bodyColumns` | `1` \| `2` |  | `1` | 1 = terms below each other, 2 = side by side. |

### `columns[]`

Columns of the course table.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `field` | `course_code` \| `course_name` \| `credits` \| `score` \| `grade` \| `grade_point` \| `quality_points` \| `remark` | yes |  | What it shows. `quality_points` = credits × grade point. `remark` = written by the renderer, such as a repeated attempt that does not count. |
| `label` | Amharic + English text | yes |  | Heading. |
| `sequence` | number | yes |  | Printing order, from 1. |
| `widthPercent` | number |  |  | Width, in percent: 1 to 100. |

### `display`

What else is printed.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `groupBy` | `term` \| `study_year` \| `none` |  | `term` | How courses are grouped. |
| `termGpa` | `yes` \| `no` |  | `yes` | GPA of each term. |
| `cumulativeGpa` | `yes` \| `no` |  | `yes` | CGPA. |
| `majorGpa` | `yes` \| `no` |  | `no` | GPA of major courses. |
| `academicStanding` | `yes` \| `no` |  | `no` | Standing. |
| `gradingLegend` | `yes` \| `no` |  | `yes` | Table explaining the grades. |
| `studentPhoto` | `yes` \| `no` |  | `no` | Photo. |
| `recognizedCredits` | `yes` \| `no` |  | `yes` | Transferred courses. |
| `repeatedCourses` | `all_attempts` \| `counted_attempts` |  | `all_attempts` | Print every attempt, or only those that count. |

### `signatureBlocks[]`

Places for signatures.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `officialTitle` | Amharic + English text | yes |  | Title under the line. |
| `sequence` | number | yes |  | Order, from 1. |

### `renderer`

Program part that draws it.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `code` | text (lowercased) |  |  | Its name. |
| `version` | text |  |  | Its version. |

## Lifecycle

`draft` → `published` → `retired`. A published version is never edited; make the next version. Issued transcripts keep the version they used.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `code`, `version` | **Unique** | A version number is used once per layout. |
| `tenantId`, `status`, `organizationUnitId`, `documentTypes` | Lookup | Published layouts for a kind of document. |
| `tenantId`, `programIds`, `status` | Lookup | Layouts for a program. |
| `tenantId`, `academicLevelIds`, `status` | Lookup | Layouts for a level. |
| `tenantId`, `cohortIds`, `status` | Lookup | Layouts for an intake. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `organizationUnitId` | [OrganizationUnitModel](../OrganizationUnit/README.md) |
| `programIds[]` | [ProgramModel](../Program/README.md) |
| `academicLevelIds[]` | [AcademicLevelModel](../AcademicLevel/README.md) |
| `cohortIds[]` | [CohortModel](../Cohort/README.md) |
| `previousVersionId` | [TranscriptFormatVersionModel](../TranscriptFormatVersion/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Pointed to by**

| Model | Field |
| --- | --- |
| [IssuedDocumentModel](../IssuedDocument/README.md) | `transcriptFormatVersionId` |
| [TranscriptFormatVersionModel](../TranscriptFormatVersion/README.md) | `previousVersionId` |
| [IssuedDocumentRenderModel](../IssuedDocumentRender/README.md) | `transcriptFormatVersionId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Column widths should add up to 100. The schema does not check.
- Each `field` and each `sequence` is used once in `columns`, and each `sequence` once in `signatureBlocks`.
- `previousVersionId` must be the version just before, with the same `code`.
- `appliesToAdmissionFrom` must not be after `appliesToAdmissionUntil`.
- Refuse every edit of a `published` or `retired` version. Reprints read the layout from here, so an edit would change them.
- An empty scope list matches everybody. A query for one document type must also accept an empty `documentTypes`.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 11 transcripts and document issuance](../designs/BATCH_11_TRANSCRIPTS_AND_DOCUMENT_ISSUANCE.md)
