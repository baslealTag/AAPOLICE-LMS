# ImportBatchModel: fields that might confuse you

One uploaded import file (Excel) and its processing progress.

## 1. `fileAssetId` / `errorReportAssetId`

Upload paths, not ObjectIds.

## 2. `idempotencyKey` / `fileChecksum`

Stop the same file from being imported twice by accident.

## 3. `mode`

`create`, `update` or `upsert` for all rows of the batch.

## 4. `partial`

Some rows succeeded and some failed.

## 5. Row counters

Updated by the system as rows are processed.
