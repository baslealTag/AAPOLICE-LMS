# RecordNumberFormatModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. Format, counter or number?

| Question | Where |
| --- | --- |
| How do our case numbers look? | `prefix`, `year` and `digits` here |
| What was the last number used? | `lastNumber` in RecordNumberCounter |
| What is the number of Abebe's case? | `caseNumber` in DisciplinaryCase, as finished text |

## 2. `prefix` has no dash at the end

Save `DIS`, not `DIS-`. The system adds the dash. A dash inside is fine, as in `AASTU-TR`, but each part must start with a letter. `DIS-2026` is refused, because it would look like a prefix with a year.

## 3. Changing the prefix changes only new records

If `DIS` becomes `DC` after case 31, the old case stays `DIS-2026-0031` and the next one is `DC-2026-0032`. The count goes on, and letters already printed stay right.

## 4. `year` also decides when counting starts again

`gregorian` starts at 1 in January, `ethiopian` in Meskerem. `none` never starts again, so choose more `digits` for it.

## 5. `digits` is the shortest length, not a limit

With 4 digits, the number after `9999` is `10000`.
