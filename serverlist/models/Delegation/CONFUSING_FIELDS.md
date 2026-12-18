# DelegationModel: fields that might confuse you

A temporary hand-over of some permissions from one staff position to another user, usually with a letter.

## 1. `delegator` vs `fromPosition`

`fromPosition` is the appointment whose authority is delegated; `delegator` is the person holding it.

## 2. `permissionIds`

Only these permissions move, not the whole position.

## 3. Three decisions

`activatedBy/At`, `rejectedBy/At` and `revokedBy/At` match the statuses `active`, `rejected`, `revoked`.

## 4. `delegationLtr` / `revokingLtr`

Upload paths of the delegation and revocation letters.
