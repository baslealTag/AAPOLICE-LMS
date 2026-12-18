# StudentProgramPlacementModel: fields that might confuse you

The stage of an enrollment the student is in now, for example first in Pre-Engineering, then placed into Mechanical Engineering.

## 1. Placement vs enrollment

Enrollment = admitted to a program once. Placement = the current stage inside it. Only one placement per enrollment can be `active`.

## 2. `decisionAt` vs `effectiveFrom`

Decision = when the choice was approved. Effective = when the student actually starts the new stage, which can be later.

## 3. `progressed` vs `changed`

Progressed = moved on to the next stage normally. Changed = moved sideways (department change).

## 4. Index on `programId` but no `programId` field

There is an index `{tenantId, programId, status}` but no `programId` field; the index is useless until the field is added (or the index removed).

## 5. `sourceSystem` / `externalId` / `importBatchId`

Only filled for records that came from an import or an old system. A normal record created in the app leaves them empty. The partial unique index only checks rows where both strings exist.
