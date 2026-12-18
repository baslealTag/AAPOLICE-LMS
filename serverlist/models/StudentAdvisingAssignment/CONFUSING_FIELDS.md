# StudentAdvisingAssignmentModel: fields that might confuse you

An advisor assigned to one enrollment, class group or cohort.

## 1. `scopeType` + three target fields

Only one of `enrollmentId`, `classGroupId`, `cohortId` is filled, matching `scopeType`. The others stay empty.

## 2. Which advisor wins

If several apply, the most specific wins: enrollment, then class group, then cohort. An active substitute beats the primary it covers.

## 3. `programId` on cohort scope

A cohort can contain several programs, so a cohort advisor is limited to one program.

## 4. `academicTermId` vs `validFrom` / `validUntil`

Either limit by term, or by dates. Empty term means the dates decide.

## 5. Changing advisors

A course selection request remembers the advisor it was sent to. Changing this record affects new requests, not open ones.

## 6. `advisorUserId`

Copied from the appointment for quick look-ups.
