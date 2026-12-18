# CMSContentModel: fields that might confuse you

A page, announcement, news item or FAQ shown on the portal, with revisions.

## 1. `slug` + `revision`

All revisions of one page share the slug. Show the published revision with the highest number.

## 2. `status` vs `publishAt`/`unpublishAt`

A `published` item only shows between these dates.

## 3. `mediaAssetIds`

Upload paths (strings), not ObjectIds.

## 4. `kind` / `audience`

Plain strings; allowed values are checked in controllers, not by the schema.
