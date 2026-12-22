# StudentCourseRegistrationModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. Why does it point to the student and not the enrollment?

A student in two programs takes a shared course once: one seat, one exam, one grade. Each program gets its own entry in `creditApplications`, perhaps with different credits.

## 2. `dropped` and `withdrawn`

Dropped in week 1: as if it never happened, no grade, no attempt used. Withdrawn in week 10: stays on the transcript, normally as W, and counts as an attempt.

## 3. `attemptNumber` is not an exam attempt

It counts how often the student took the **course**. Tries at one quiz are in AssessmentAttempt.

## 4. Who is in the class?

Filter on `courseOfferingId` and `status: "enrolled"`. Without the status, dropped students appear too.

## 5. `status` appears twice

The main one is about being in the course. `creditApplications[].status` is about counting for one program.

## 6. `requirementId` has no `ref`

Load the curriculum in `curriculumVersionId`, then `requirements.id(requirementId)`.
