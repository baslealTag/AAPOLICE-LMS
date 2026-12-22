# IPModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. What does an `allow` rule do?

That depends on the middleware. An allow list only matters if unlisted addresses are refused. The model stores the rule but does not say what happens to addresses with no rule.

## 2. The default is `deny`

Leaving out `action` blocks the address.

## 3. A misspelled `action` is accepted

There is no `enum`. "block" would be saved, then match neither deny nor allow.

## 4. `status` and `validUntil`

A rule past `validUntil` still says `active`. Check both.
