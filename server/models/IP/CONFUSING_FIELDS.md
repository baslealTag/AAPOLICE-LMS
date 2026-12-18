# IPModel: fields that might confuse you

An allow or deny rule for an IP address in a tenant.

## 1. `action`

`deny` blocks the address, `allow` allows it (for example when only listed IPs are allowed).

## 2. `status` vs `validUntil`

A rule stops working when revoked or after `validUntil`.

## 3. One rule per address

Unique on `{tenantId, address}`.
