# PersonModel: fields that might confuse you

The real human: name, contact, Fayda number, gender, birth date, address, signature. Shared across tenants.

## 1. `fyadaNumber` vs `faydaVerifiedAt`

Same Fayda national ID; the number field is spelled `fyada`.

## 2. `tenantIds`

One Person can belong to many organizations. When someone registers, find the existing Person by email/phone and add the tenant instead of creating a duplicate.

## 3. Person vs User vs Student

Person = the human. User = their login. Student = their student record in one tenant.

## 4. `signature`

A Base64 image. IssuedDocument copies it at issuance.

## 5. `email` and `fyadaNumber` are globally unique

Across all tenants, because a Person is shared.
