# FormSubmissionModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. Which value field do I use?

| Question type | Field |
| --- | --- |
| `text` | `textValue` |
| `number` | `numberValue` |
| `date` | `dateValue` |
| `boolean` | `booleanValue` |
| `select` | `optionValue` |
| `multiselect` | `optionValues` |
| `file` | `filePaths` |

The schema would accept several at once. The controller must not.

## 2. `optionValues` and `filePaths` are always there

They default to empty lists, so an empty list on a text answer means nothing.

## 3. `filePaths` and `attachmentEvidence`

A file that answers the question "Upload your clinic letter" goes to that answer's `filePaths`. A file added to support the request in general goes to `attachmentEvidence`.

## 4. The submission is not the request

It only holds answers. What is being asked for (a late registration, an exception) is another record that points here.
