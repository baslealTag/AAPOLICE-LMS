# StudentProgramPlacementModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. Which program is this stage in?

There is no `programId` here. Load the curriculum: `placement.curriculumVersionId.programId`.

## 2. `decisionAt` and `effectiveFrom`

Abebe's choice was approved on 20 June (`decisionAt`), but he starts in Mechanical on 11 September (`effectiveFrom`). In between he is still in the first stage.

## 3. `progressed` or `changed`?

Common year → Mechanical is `progressed`: the normal next step. Mechanical → Civil is `changed`: a switch.

## 4. Placement does not mean a class

It is about program and curriculum. The section a student sits in is StudentClassGroup.
