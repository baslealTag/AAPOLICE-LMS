# CMSContentModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. `published` does not always mean visible

It is visible only between `publishAt` and `unpublishAt`. An empty `publishAt` means no start limit was set; an empty `unpublishAt` means no end.

## 2. `slug` and `revision`

The slug names the page, the revision names one edition of it. `?slug=registration-open` can return several records; pick the published one with the highest revision.

## 3. A wrong `audience` can leak content

The default is `public`. A misspelled value is saved without error, so the reading code must treat unknown values as hidden.
