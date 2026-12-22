# CourseTeachingPlanModel

The teaching plan of a course section: units in order, their topics, dates and activities, and the learning outcomes they cover. It has versions.

## Who uses it and when

- **The instructor** writes and publishes it.
- **The department** may approve it.
- **Class sessions, materials and assessments** point to its units.

## Example

Plan version 1 of MATH201 A has unit 3, "Multiple integrals", planned for week 3 with two lectures and one lab. The lecture slides, the session of 14 September and Quiz 1 all point to unit 3. The sections below show the data.

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Controllers take it from the signed-in session, never from the request body, and filter every query by it. |
| `eLearningCourseId` | id of [ELearningCourseModel](../ELearningCourse/README.md) |  |  | The workspace. |
| `courseOfferingId` | id of [CourseOfferingModel](../CourseOffering/README.md) |  |  | The section. |
| `version` | number |  | `1` | Version number, starting at 1. |
| `previousVersionId` | id of [CourseTeachingPlanModel](../CourseTeachingPlan/README.md) |  |  | The version it replaces. |
| `units[]` | list of objects, see below |  |  | Main parts of the course. |
| `status` | `draft` \| `published` \| `superseded` |  | `draft` | `draft`, `published` or `superseded`. |
| `publishedAt` | date |  |  | When it was published. |
| `publishedBy` | id of [UserModel](../User/README.md) |  |  | Who published it. |
| `approvalWorkflowInstanceId` | id of [WorkflowInstanceModel](../WorkflowInstance/README.md) |  |  | The approval, if the department requires one. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

### `units[]`

Main parts of the course. Each has an `_id` that sessions, materials and assessments store.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `sequence` | number |  |  | Order. |
| `title` | Amharic + English text | yes |  | Title of the unit. |
| `description` | Amharic + English text |  |  | Summary. |
| `learningOutcomeIds[]` | list of: id (no `ref`) |  |  | Outcomes covered, items in the CourseVersion's `learningOutcomes[]`. |
| `plannedWeek` | number |  |  | Week of the term. |
| `plannedStartDate` | date |  |  | First planned day. |
| `plannedEndDate` | date |  |  | Last planned day. |
| `plannedHours` | number |  |  | Planned hours. |
| `topics[]` | list of objects, see below |  |  | Smaller subjects inside a unit. |
| `activities[]` | list of objects, see below |  |  | Teaching activities, optional. |

### `units[].topics[]`

Smaller subjects inside a unit.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `sequence` | number |  |  | Order. |
| `title` | Amharic + English text | yes |  | Title of the topic. |

### `units[].activities[]`

Teaching activities, optional.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `type` | `lecture` \| `lab` \| `tutorial` \| `self_study` \| `field_work` \| `assessment` |  |  | Kind of activity. |
| `description` | Amharic + English text |  |  | What happens. |
| `hours` | number |  |  | Total hours, useful for self-study without fixed times. |
| `schedule[]` | list of objects, see below |  |  | Planned times, one entry each time it takes place. |

### `units[].activities[].schedule[]`

Planned times, one entry each time it takes place.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `plannedStartAt` | date |  |  | Start, in UTC. |
| `plannedEndAt` | date |  |  | End, in UTC. |
| `classSessionId` | id of [ClassSessionModel](../ClassSession/README.md) |  |  | The real session, once known. |
| `note` | Amharic + English text |  |  | Remark. |

## Lifecycle

`draft` → `published` → `superseded`. A published plan is not edited. To change it, copy it to the next version, mark the old one `superseded`, then publish the new one; the other order breaks the unique index.

## Units and activities

A unit has planned dates for the whole unit (`plannedStartDate`, `plannedEndDate`, `plannedWeek`, `plannedHours`). Activities are optional; a unit can have many, and each activity can be scheduled many times in `schedule[]`.

```js
units: [{
  title: { en: "Multiple integrals" },
  plannedWeek: 3,
  plannedStartDate: "2026-09-14",
  plannedEndDate: "2026-09-28",
  activities: [
    { type: "lecture", hours: 6, schedule: [
        { plannedStartAt: "2026-09-14T05:30Z", plannedEndAt: "2026-09-14T07:00Z", classSessionId: mon },
        { plannedStartAt: "2026-09-16T05:30Z", plannedEndAt: "2026-09-16T07:00Z", classSessionId: wed },
    ] },
    { type: "lab", hours: 3, schedule: [
        { plannedStartAt: "2026-09-18T11:00Z", plannedEndAt: "2026-09-18T14:00Z" },
    ] },
    { type: "self_study", hours: 4 }, // no fixed time, so no schedule
  ],
}]
```

- `schedule[].plannedStartAt` / `plannedEndAt` are real date-times stored in UTC (local 08:30 = 05:30Z).
- `schedule[].classSessionId` is optional. Set it when the activity is held in a dated ClassSession, so plan and actual class can be compared.
- `hours` is the total planned hours; it is the only time information for activities without fixed times, such as self-study.
- Plan dates are a plan. The class actually held is the ClassSession; changing a published plan means a new plan version.

## Learning outcomes in units (`units[].learningOutcomeIds`)

Each unit lists which learning outcomes of the course it covers.

**Where the ids come from.** CourseVersion has a `learningOutcomes` array and each outcome gets its own `_id`. Outcomes are not a separate collection, so there is no `ref`; the field stores those embedded `_id`s.

```js
// CourseVersion MATH201 v3
learningOutcomes: [
  { _id: "lo1", description: { en: "Compute derivatives of multivariable functions" } },
  { _id: "lo2", description: { en: "Evaluate double and triple integrals" } },
  { _id: "lo3", description: { en: "Apply vector calculus theorems" } },
]

// CourseTeachingPlan units
units: [
  { title: "Partial derivatives", learningOutcomeIds: ["lo1"] },
  { title: "Multiple integrals", learningOutcomeIds: ["lo2"] },
  { title: "Green's & Stokes' theorems", learningOutcomeIds: ["lo2", "lo3"] },
]
```

**What it is used for**
- Coverage check: every outcome should appear in at least one unit. If `lo3` is in no unit, the plan has a gap.
- Outcome-based assessment: Question also has `learningOutcomes`, so results can be reported per outcome ("the class scored 55% on lo2").
- Accreditation reports that ask how each outcome is taught and assessed.

**Reading the outcome text.** Plan → `courseOfferingId` → `courseVersionId`; load that CourseVersion and use `courseVersion.learningOutcomes.id(outcomeId)`. `populate` does not work without a `ref`.

**Watch out**
- Only use ids from the offering's own course version. A new version (v4) has new outcome `_id`s.
- The schema does not check that the id exists in that version; controllers must.
- Question stores `{courseVersionId, learningOutcomeId}` pairs because a question bank can serve several courses or versions. A teaching plan belongs to one offering, so the ids alone are enough.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `eLearningCourseId`, `version` | **Unique** | A version number is used once per workspace. |
| `tenantId`, `eLearningCourseId` | **Unique**, only when `status` is `published` | Only one published plan per workspace. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `eLearningCourseId` | [ELearningCourseModel](../ELearningCourse/README.md) |
| `courseOfferingId` | [CourseOfferingModel](../CourseOffering/README.md) |
| `previousVersionId` | [CourseTeachingPlanModel](../CourseTeachingPlan/README.md) |
| `units[].activities[].schedule[].classSessionId` | [ClassSessionModel](../ClassSession/README.md) |
| `publishedBy` | [UserModel](../User/README.md) |
| `approvalWorkflowInstanceId` | [WorkflowInstanceModel](../WorkflowInstance/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Ids without a `ref`** (`populate` does not work on these; the field tables say what each one identifies): `units[].learningOutcomeIds[]`.

**Pointed to by**

| Model | Field |
| --- | --- |
| [ClassSessionModel](../ClassSession/README.md) | `courseTeachingPlanId` |
| [CourseTeachingPlanModel](../CourseTeachingPlan/README.md) | `previousVersionId` |
| [CourseLearningMaterialModel](../CourseLearningMaterial/README.md) | `courseTeachingPlanId` |
| [AssessmentModel](../Assessment/README.md) | `courseTeachingPlanId` |

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- When copying a plan, keep the `_id` of unchanged units, so existing links still work.
- Outcome ids must belong to the offering's own CourseVersion.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [Batch 08a elearning course and materials](../designs/BATCH_08A_ELEARNING_COURSE_AND_MATERIALS.md)
