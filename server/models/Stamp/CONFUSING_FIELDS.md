# StampModel: fields that might confuse you

A stamp image uploaded by an organization or one of its units, used on letters, attachments or other documents.

## 1. `orgType` and `organizationUnitId`

For `orgType: "unit"` set `organizationUnitId`; for `organization` leave it empty. The schema does not check this, so controllers must.

## 2. `stamp`

The uploaded image path (or data) of the stamp itself.

## 3. Two unique indexes

Only one `active` stamp per owner and `stampType`. The name index has no status filter, so an inactive stamp still blocks its name.

## 4. Issued documents keep a copy

IssuedDocument `stamps[]` copies the image at issuance. Change a stamp by uploading a new one and making the old one inactive.
