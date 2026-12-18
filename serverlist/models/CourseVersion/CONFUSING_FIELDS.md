# CourseVersionModel: fields that might confuse you

One version of a course's content: name, contact hours, learning outcomes and syllabus. A change to the content makes a new version.

## 1. `version` vs `status`

A retired version still exists for history. The course's `currentVersionId` says which version is used for new things.

## 2. `contactHours[]`

Hours per kind (lecture, lab, tutorial), not credits. Credits are set per curriculum requirement, so the same course can give different credits in different programs.

## 3. `learningOutcomes[]._id`

Other models (teaching plans, questions) refer to outcomes by this embedded id, together with the course version id.

## 4. `academicLevelIds`

Levels the course is meant for, not the year in which it is taken.

## 5. `validFrom` / `validUntil`

`validUntil` is exclusive: the version stops applying at that instant. An empty `validUntil` means no end yet.

## 6. `sourceSystem` / `externalId` / `importBatchId`

Only filled for records that came from an import or an old system. A normal record created in the app leaves them empty. The partial unique index only checks rows where both strings exist.
