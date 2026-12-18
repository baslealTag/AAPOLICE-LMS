# CourseTeachingPlanModel

**Purpose:** A versioned plan of units, topics and activities for an e-learning course.

## Example

Plan v1 of MATH201 A has unit 3 "Vector calculus". A class session, a material and a quiz can each point to unit 3.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `eLearningCourseId` | ELearningCourseModel |
| `courseOfferingId` | CourseOfferingModel |
| `previousVersionId` | CourseTeachingPlanModel |
| `publishedBy` | UserModel |
| `approvalWorkflowInstanceId` | WorkflowInstanceModel |
| `units[].activities[].schedule[].classSessionId` | ClassSessionModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.); `createdBy` (The user who created the record.)

### Embedded ids (no `ref`)

These ObjectId fields have no `ref`, so Mongoose `populate` does not work on them. Most hold the `_id` of an item inside another document's array (load that document and find the item by id). `CONFUSING_FIELDS.md` explains each one.

- `units[].learningOutcomeIds[]`

### Pointed to by

| Model | Field |
| --- | --- |
| ClassSessionModel | `courseTeachingPlanId` |
| CourseTeachingPlanModel | `previousVersionId` |
| CourseLearningMaterialModel | `courseTeachingPlanId` |
| AssessmentModel | `courseTeachingPlanId` |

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

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
