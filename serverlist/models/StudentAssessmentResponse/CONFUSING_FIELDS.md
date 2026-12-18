# StudentAssessmentResponseModel: fields that might confuse you

The answer to one item in an attempt.

## 1. Only one answer field is used

Depending on the question type: `selectedOptionIds`, `booleanValue`, `textValue`, `blankValues` or `filePaths`.

## 2. `selectedOptionIds`

Option `_id`s from the question revision, not text.

## 3. `saveSequence`

Increases with every autosave. An older save that arrives late is rejected so it can't overwrite newer work.

## 4. `status`

`draft` while editing; becomes `submitted` when the attempt is submitted.
