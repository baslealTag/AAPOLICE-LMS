# ImportTemplateModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. Target, template, batch, row

| Model | Example |
| --- | --- |
| ImportTarget | "Students can be imported, with these fields" |
| ImportTemplate | "In our old system's file, Email is in the column E-mail" |
| ImportBatch | "The file uploaded on 2 October" |
| ImportRow | "Line 14 of that file" |

## 2. `blankCellPolicy: "clear_optional"` deletes data

With it, an empty phone column wipes existing phone numbers. Keep the default `preserve` unless clearing is really wanted.

## 3. `column` is a title, not a letter

Store "Email Address", not "C". Moving a column in the file does no harm; renaming it does.
