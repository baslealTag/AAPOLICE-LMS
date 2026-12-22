# ProgramPathwayVersionModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. `entryProgramId` and `decisionProgramId`

Entry = where the student **started**. Decision = where the student **is now**. For the first choice they are the same program.

## 2. Which version applies to a student?

The one in force when they **choose**, not when they were admitted. Meron was admitted under version 1 in 2026. When she chooses a specialization in 2028, the 2028 version applies. Choices already made are not changed.

## 3. `supersedesVersionId`

Same idea as `previousVersionId` in other models, only named differently.
