# ImportBatchModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. `idempotencyKey` and `fileChecksum`

The key identifies one **upload action** and is enforced by a unique index. The checksum identifies the **file content** and is only a hint: it has no index, so the service must compare it and warn.

## 2. `mode`

| Mode | Record exists | Record does not exist |
| --- | --- | --- |
| `create` | row fails or is skipped | created |
| `update` | updated | row fails |
| `upsert` | updated | created |

This is what the names mean. Check the handler for a target to see exactly how it treats each case.

## 3. `partial` is a finished state

The good rows are already in the database. Fix the bad rows and upload only those, or use `upsert`; uploading the whole file again in `create` mode will hit existing records.

## 4. Names ending in `AssetId`

`fileAssetId` and `errorReportAssetId` are file paths. There is no asset model.
