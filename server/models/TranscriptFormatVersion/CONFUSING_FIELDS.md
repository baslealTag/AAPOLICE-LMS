# TranscriptFormatVersionModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. Which layout does a student get?

The one for the student's **intake or admission date**, not for today. Someone admitted in 2016 who prints in 2026 gets the 2016 layout.

## 2. The letterhead is elsewhere

LetterHeaderFooterVersion holds the top, bottom and watermark. This model describes the part between them.

## 3. `repeatedCourses` does not change the GPA

It only decides what is printed. The GPA follows the academic policy. With `all_attempts`, add a `remark` column: there the renderer marks attempts whose `countsTowardGpa` is `no`.

## 4. `signatureBlocks` are empty places

Who really signs is saved in `IssuedDocument.signatories`, in the order of the blocks: the first signatory goes in the first block. Titles are not compared, because their wording can differ.

## 5. `renderer` needs a developer

A new `renderer.code` does nothing until the program contains that part.
