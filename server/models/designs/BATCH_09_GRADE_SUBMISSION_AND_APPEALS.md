**Purpose Of The Model (GradeReportSubmissionModel):** is one course section's grade sheet, sent by the instructor for approval.

**Purpose Of The Model (GradeChangeRequestModel):** is a request to change one approved course grade: a student appeal, an instructor correction, or completing an Incomplete.

# Batch 9: grade report submission and grade changes

Status: **schemas written 2026-12-22. Controllers and services are not implemented.**
Models, in order: GradeReportSubmissionModel -> GradeChangeRequestModel.

Field meanings are in the schema comments and in each model's `README.md` and
`CONFUSING_FIELDS.md`. Conventions are as in
[batch 4](BATCH_04_ADMISSION_AND_INITIAL_REGISTRATION.md).

## Changes to existing models

`CourseResultModel.gradeChangeRequestId` now has `ref: "GradeChangeRequestModel"`. Batch 8C left it without a ref until this model existed.

`AcademicPolicyVersionModel` gains `gradeChangeRules` (`appealWindowDays`, `incompleteCompletionDays`), so `filingDeadlineAt` has a source.

## How it works

1. When the CourseResults of an offering are calculated, the instructor creates a GradeReportSubmission. The system copies each grade into `entries` and calculates `summary`.
2. Submitting it sets the CourseResults to `submitted` and starts the approval workflow.
3. If it is rejected, the sheet closes (`current: no`). The instructor corrects the grades and sends a new attempt.
4. If it is approved, the system sets every listed CourseResult to `approved` in one transaction, then marks the sheet `applied`. `application.idempotencyKey` makes a retry safe.
5. After that, a grade changes only through a GradeChangeRequest. Applying one creates the next CourseResult version, sets the old one to `superseded`, and lists the issued transcripts that must be replaced.

## Rules the services must check

- Compare each entry's `resultVersion` with the live CourseResult before applying. If they differ, stop and mark the sheet `failed`.
- Check that the submitter has a TeachingAssignment allowed to submit grades for the offering.
- An instructor cannot approve their own sheet or grade change.
- After a grade change, recalculate the student's standing for that term and all later terms.
- Check that a student only appeals their own grade.

## Examples

**GradeReportSubmissionModel.** Dr. Abebe submits the MATH201 A sheet with 58 grades. The department head rejects it because 2 students are missing. Dr. Abebe sends attempt 2 with 60 grades, it is approved, and all 60 CourseResults become `approved`.

**GradeChangeRequestModel.** Hana got B in MATH201 but her final exam total was added wrongly. She appeals. The instructor proposes A-, the dean approves, and the system creates CourseResult version 2 with A-. Version 1 stays as `superseded`.

## Questions to decide

1. How many days does a student have to appeal, and to finish an Incomplete? The policy now has a field for each.
2. Who approves: department head only, or department head and then dean? The workflow definition supports both.
3. Should students see grades as soon as they are approved, or on one release date (`publishedAt`)?
