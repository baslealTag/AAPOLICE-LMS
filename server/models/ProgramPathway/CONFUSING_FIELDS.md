# ProgramPathwayModel: fields that might confuse you

One allowed route inside a pathway version: from one program to another.

## 1. Edge, not a path

One row is one step from → to. A full path over several stages is several rows.

## 2. `versionId`

Every edge belongs to one pathway version; a new version needs its own edge rows.
