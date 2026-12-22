**Purpose Of The Model (HousingRoomModel):** is one dormitory room and its beds.

**Purpose Of The Model (HousingApplicationModel):** is a student's request for a dormitory place for a year or a term.

**Purpose Of The Model (HousingAllocationModel):** is one student given one bed for one period, from reservation to check-out.

**Purpose Of The Model (StudentServiceRequestModel):** is a general request to a student-service office, such as a new ID card, leave of absence or a dormitory repair.

# Batch 13: housing and student services

Status: **schemas written 2026-12-22. Controllers and services are not implemented.**
Models, in order: HousingRoomModel -> HousingApplicationModel -> HousingAllocationModel -> StudentServiceRequestModel.

Field meanings are in the schema comments and in each model's `README.md` and
`CONFUSING_FIELDS.md`. Conventions are as in
[batch 4](BATCH_04_ADMISSION_AND_INITIAL_REGISTRATION.md).

## Changes to existing models

None.

## How it works

1. The housing office creates rooms with their beds.
2. Students apply for a year or a term. The system calculates priority, and the office approves, waitlists or rejects.
3. Approved students receive a HousingAllocation for one bed. It is `reserved` until check-in.
4. Check-in and check-out record keys and room condition. Damage creates an invoice, and an unpaid one can lead to a hold.
5. Everything without its own model, such as ID cards, leave or repairs, goes through StudentServiceRequest.

## Rules the services must check

- Match `genderPolicy` with `Person.gender`, and check room status, bed status and required features.
- Before saving an allocation, check for overlapping dates. The unique index stops two students in one bed for the same period, but not a whole-year and a one-term allocation of the same bed.
- Changing rooms ends the old allocation and creates the new one in one transaction.
- Remove `staff` messages before returning a service request to a student.
- An approved leave, withdrawal or readmission request must also update StudentProgramEnrollment `status` in the same transaction as `resolution`.
- Show `specialNeeds` and restricted requests only to authorized staff.

## Examples

**HousingRoomModel.** Block 12, room 204 is a shared room for female students with 4 beds: A, B, C and D. Bed D is out of service.

**HousingApplicationModel.** Sara comes from Hawassa and applies for 2026/27. She gets a priority score of 80 for living outside the city, is approved, and later receives a bed.

**HousingAllocationModel.** Sara gets bed B in Block 12-204 for 2026/27. She checks in on 1 October and receives key 204-B. In January she moves to room 310, so this record ends and a new one starts.

**StudentServiceRequestModel.** Abebe lost his ID card. He sends an `id_card` request, the registrar's office takes it, asks for a police report in `messages`, and marks it resolved.

## Questions to decide

1. Is housing given per year or per term? Both are supported, and per year is the default.
2. What gives priority: distance from home, disability, year of study?
3. Are beds given automatically by score or chosen by staff?
