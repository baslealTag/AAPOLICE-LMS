# TranscriptFormatVersionModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. Which layout does a student get?

The one for the student's **intake or admission date**, not for today. Someone admitted in 2016 who prints in 2026 gets the 2016 layout.

## 2. The letterhead is elsewhere

LetterHeaderFooterVersion holds the top, bottom and watermark. This model describes the part between them.

## 3. `repeatedCourses` does not change the GPA

It only decides what is printed. The GPA follows the academic policy.

## 4. `signatureBlocks` are empty places

Who really signs is saved in `IssuedDocument.signatories`.

## 5. `renderer` needs a developer

A new `renderer.code` does nothing until the program contains that part.
