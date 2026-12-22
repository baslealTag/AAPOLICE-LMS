# InitialStudentRegistrationModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. Why is this separate from the application?

Being accepted and turning up are different events. Many admitted people never register, and no Student should be made for them.

## 2. `approved` is not yet a student

Only `completed` is. Between them the system creates the records.

## 3. `steps` and the workflow are different

Steps are a checklist at the desk (photo taken, documents seen). The workflow is the official approval. Both must be finished.

## 4. `result.reusedStudent`

A graduate coming back for a master's already has a Student at this university. It is linked, not created again, and this says `yes`.

## 5. `finalization.idempotencyKey`

If someone clicks twice or the server restarts, the second run finds the same key and returns the first result. It is not a password.

## 6. Two places with placement information

`placement` here is the **plan**. `result.placementId` is the real StudentProgramPlacement made from it.
