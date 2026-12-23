# QuestionBankModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. `ownerUnitId` and `courseIds`

Who owns it, and what it is for. A bank owned by Mathematics can serve an engineering course.

## 2. `access` and `shareWithUnit`

`shareWithUnit: "yes"` gives the whole department **viewing** only. To let someone edit, add them to `access`.

## 3. Access goes to a position

If a lecturer's appointment ends, their access should end too, though the entry stays in the list. Check that the position is still active.

## 4. Private bank or department bank?

There is no field for this. It follows from the access settings:

| | Private bank | Department bank |
| --- | --- | --- |
| Made by | The server, one for each teacher | The department |
| `code` | `private_<userPositionId>` | Chosen, such as `math201_bank` |
| `access` | The teacher as `owner` | Everyone who works on it |
| `shareWithUnit` | `no` | Often `yes` |
| Good for | Questions of an exam that is still to come | Questions that everyone may use again |

New questions start in the private bank, so other teachers do not see exam questions before the exam.

## 5. Sharing some questions, or all of them

`shareWithUnit` and `access` work on the whole bank. To share only some questions, copy them to a department bank as new questions with their own `familyId`. The originals stay where they are, so old exams do not change.
