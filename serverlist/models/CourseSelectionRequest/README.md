# CourseSelectionRequestModel

**Purpose:** One course change request in a term. `requestType` is `custom` (the student chooses their own full load instead of the class group's normal load), `add` (adds courses, for example retaking a failed course) or `drop` (drops registered courses).

## Example

Abebe asks to add PHYS202 and drop MATH201 section A. `resultingLoad` shows his full list after the change; when approved and applied, course registrations change.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `termRegistrationId` | StudentTermRegistrationModel |
| `enrollmentId` | StudentProgramEnrollmentModel |
| `academicTermId` | AcademicTermModel |
| `previousRequestId` | CourseSelectionRequestModel |
| `additions[].courseOfferingId` | CourseOfferingModel |
| `additions[].studentCourseRegistrationId` | StudentCourseRegistrationModel |
| `additions[].curriculumVersionId` | CurriculumVersionModel |
| `removals[].courseOfferingId` | CourseOfferingModel |
| `removals[].studentCourseRegistrationId` | StudentCourseRegistrationModel |
| `removals[].curriculumVersionId` | CurriculumVersionModel |
| `resultingLoad[].courseOfferingId` | CourseOfferingModel |
| `resultingLoad[].studentCourseRegistrationId` | StudentCourseRegistrationModel |
| `resultingLoad[].curriculumVersionId` | CurriculumVersionModel |
| `advisingAssignmentId` | StudentAdvisingAssignmentModel |
| `advisorPositionId` | UserPositionModel |
| `formSubmissionId` | FormSubmissionModel |
| `workflowDefinitionId` | WorkflowDefinitionModel |
| `workflowInstanceId` | WorkflowInstanceModel |
| `application.appliedBy` | UserModel |

Standard links: `tenantId` (The organization (tenant) that owns this record.); `createdBy` (The user who created the record.)

### Embedded ids (no `ref`)

These ObjectId fields have no `ref`, so Mongoose `populate` does not work on them. Most hold the `_id` of an item inside another document's array (load that document and find the item by id). `CONFUSING_FIELDS.md` explains each one.

- `campaignWindowId`
- `additions[].requirementId`
- `removals[].requirementId`
- `resultingLoad[].requirementId`

### Pointed to by

| Model | Field |
| --- | --- |
| CourseSelectionRequestModel | `previousRequestId` |
| StudentCourseRegistrationModel | `sourceRequestId` |
| StudentCourseRegistrationModel | `droppedByRequestId` |

## Approval and rejection rules

The credit checks and the scenarios that approve, reject or fail a request are explained in `../StudentTermRegistration/README.md`, section "Credit limit and add/drop logic".

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
