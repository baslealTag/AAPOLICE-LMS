# ProgramPathwayVersionModel: fields that might confuse you

A dated version of the rules for moving from one program stage to the next, for example from Pre-Engineering to a specific engineering department.

## 1. `entryProgramId` vs `decisionProgramId`

Entry = the program the student was admitted to. Decision = the stage where the next choice is made. For a first choice they are the same; for a later choice the decision program is the current stage.

## 2. `validFrom`/`validUntil`

Control which version applies to future decisions only; choices already recorded keep their version.

## 3. `supersedesVersionId`

The older version this one replaced (same as previousVersionId elsewhere).
