# HousingAllocationModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. Planned and real dates

| Planned | Real |
| --- | --- |
| `startsAt` | `checkIn.at` |
| `endsAt` | `checkOut.at` |

## 2. `endedAt` and `checkOut.at`

`checkOut.at` is when the student handed over the room. `endedAt` is when the record gave up the bed. A cancelled reservation has `endedAt` but no check-out.

## 3. `bedId` has no `ref`

Load the room, then `room.beds.id(bedId)`.

## 4. `damageFound: "yes"` charges nothing

It is only recorded. The cost is a StudentInvoice whose `source` is this allocation.

## 5. `current` and `status`

`current` answers one question: does this record hold the bed? The service must change both together.
