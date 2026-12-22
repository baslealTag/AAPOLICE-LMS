# GradingScaleVersionModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. Exactly where does a band end?

The lower limit belongs to the band, the upper does not. With A = 85 to 90 and A+ = 90 to 100:

| Score | Grade |
| --- | --- |
| 89.99 | A |
| 90 | A+ |
| 100 | A+ (the top limit is included) |

## 2. Rounding can change the grade

With `half_up` and 0 decimals, 84.6 becomes 85 and moves up a band. With `none` it stays below. Round once, on the total; rounding every component first gives other results.

## 3. `isPassing` and `countsTowardGpa` are separate

| Grade | Passing | In GPA |
| --- | --- | --- |
| A | yes | yes |
| F | no | yes, with 0 points |
| P (pass/fail course) | yes | no |
| I (Incomplete) | no | no |

## 4. A special grade is never found from a score

A student with 0 because the exam was missed is not automatically "I". Someone decides that.
