# FormDefinitionModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. `key`, `label` and position

Answers are stored under `key`. Changing a label or the order is harmless. Changing a key makes old and new answers look like different questions. Keep the key while the meaning stays the same.

## 2. `type: "description"` is not a long text answer

It is a piece of explanation inside the form. For a typed answer, short or long, use `text`.

## 3. `options[].value` and `options[].label`

The value is saved in the answer, the label is shown. Labels can be translated later without touching saved answers.

## 4. `required` is true/false

Not `yes`/`no` as in most models here.

## 5. `constraints` are stored, not applied

Setting `maximumFiles: 2` does not stop a third file. The controller must read the limit and check.
