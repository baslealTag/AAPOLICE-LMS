**Purpose Of The Model (ELearningCourseModel):** is the online workspace of one course offering; it is not a second course identity.

**Purpose Of The Model (CourseTeachingPlanModel):** is the versioned plan of units, topics, learning outcomes and teaching activities for an offering.

**Purpose Of The Model (CourseLearningMaterialModel):** is one learning resource (file, link, note, reading or video) with its publication and audience rules.

# Batch 8A: e-learning course environment and materials

Status: **proposed design, 2026-12-14. Not yet agreed or implemented.**
Three new models, in order: ELearningCourseModel -> CourseTeachingPlanModel ->
CourseLearningMaterialModel. No existing schema changes. Depends on batch 5
(offerings, teaching assignments) and batch 6 (course registrations).
Catalog after batches 4-8A: 71 models.

Conventions are as in [batch 4](BATCH_04_ADMISSION_AND_INITIAL_REGISTRATION.md).
Requirements: [EL-001](../tasks/ELEARNING_AND_ONLINE_ASSESSMENT.md).

## Model responsibilities

| Model                       | What it stores                                                                          |
| --------------------------- | --------------------------------------------------------------------------------------- |
| ELearningCourseModel        | The online workspace for one CourseOffering; not a second course identity                |
| CourseTeachingPlanModel     | Versioned plan of units/topics, outcomes, activities and their order                    |
| CourseLearningMaterialModel | One resource (file, link, note, reading, video) with publication and audience rules     |

## Access rule (no participant arrays)

Who can see or manage the workspace is derived, never copied:
instructors through active TeachingAssignments on the offering (and their
permissions.manageMaterials), students through current StudentCourseRegistrations
with status enrolled. Dropping a course removes access automatically. Storing
participant lists here would drift from registration.

## ELearningCourseModel fields

| Field                            | Meaning                                                                 |
| -------------------------------- | ----------------------------------------------------------------------- |
| tenantId                         | Owning OrganizationModel                                                |
| courseOfferingId                 | CourseOfferingModel; unique per tenant (one workspace per offering)     |
| courseId / courseVersionId / academicTermId | Copied from the offering                                     |
| title / description              | multilingualRequired (defaults from the course version) / multilingualOptional |
| coverImagePath                   | Upload path                                                             |
| copiedFromId                     | ELearningCourseModel of a previous term the content was copied from     |
| status                           | draft / published / archived, default draft                             |
| publishedAt / archivedAt         | Dates                                                                   |

Students see the workspace only when published. Archived workspaces stay
readable for enrolled students of that term unless policy says otherwise.
Copying from a previous term creates new plan/material documents with
copiedFromId links; it never shares documents between terms.

Indexes: unique tenant/courseOfferingId; tenant/term/status; tenant/courseId/term.

## CourseTeachingPlanModel fields

| Field              | Meaning                                                                    |
| ------------------ | -------------------------------------------------------------------------- |
| tenantId           | Owning OrganizationModel                                                   |
| eLearningCourseId / courseOfferingId | Workspace and offering                                   |
| version / previousVersionId | Published plans are not edited; a change creates a new version   |
| units              | Embedded, default [], see below                                            |
| status             | draft / published / superseded, default draft                              |
| publishedAt / publishedBy | Date and UserModel                                                  |
| approvalWorkflowInstanceId | Optional department approval, when policy requires it               |

units[] keep an automatic \_id (ClassSession.teachingPlanUnitId and materials
point at it): sequence, title (multilingualRequired), description,
learningOutcomeIds (embedded CourseVersion learningOutcomes \_ids),
plannedWeek, plannedStartDate, plannedHours, topics[] (\_id, sequence, title),
activities[] (no \_id: type lecture / lab / tutorial / self_study / field_work /
assessment, description, hours). When a new plan version is cloned, unchanged
units keep their \_id so materials and sessions still point at the right unit.

Indexes: unique tenant/eLearningCourse/version; partial unique
tenant/eLearningCourse where status published.

## CourseLearningMaterialModel fields

| Field                  | Meaning                                                                      |
| ---------------------- | ---------------------------------------------------------------------------- |
| tenantId               | Owning OrganizationModel                                                     |
| eLearningCourseId / courseOfferingId | Workspace and offering                                         |
| teachingPlanUnitId     | Optional embedded unit \_id it belongs to                                    |
| materialType           | file / link / note / reading / video / other                                 |
| title / description    | multilingualRequired / multilingualOptional                                  |
| body                   | multilingualOptional rich text for notes                                     |
| filePaths              | Trimmed String[], default []; private upload paths                           |
| externalUrl            | For links and hosted video                                                   |
| sequence               | Order within its unit                                                        |
| audience               | Singleton (no \_id): classGroupIds (default [] = all enrolled)               |
| availableFrom / availableUntil | Scheduled visibility                                                 |
| downloadable           | yes / no, default yes                                                        |
| familyId               | \_id of the first version; shared by all versions of the material            |
| version / previousVersionId / current | A published edit creates a new version; current marks the live one |
| status                 | draft / published / withdrawn, default draft                                 |
| publishedAt / publishedBy | Date and UserModel                                                        |
| teachingAssignmentId   | Authoring teaching assignment (proves permission at creation)                |
| copiedFromId           | Material copied from a previous term                                         |

"Scheduled" is published with a future availableFrom, so it needs no extra
status. Files are served through an access-checked route, never as public paths.

Indexes: tenant/eLearningCourse/teachingPlanUnit/sequence;
tenant/eLearningCourse/status/availableFrom; tenant/previousVersionId;
partial unique tenant/familyId where current = yes.

## Decisions needed before writing schemas

1. Should a teaching plan need department approval before publishing?
2. Keep every material version (proposed) or only the latest file?
3. Do archived workspaces stay visible to past students (proposed yes)?
