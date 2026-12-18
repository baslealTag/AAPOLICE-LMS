# PersonModel

**Purpose:** The real human: name, contact, Fayda number, gender, birth date, address, signature. Shared across tenants.

## Example

Abebe has one Person. His User (login) and his Student record at AASTU both point to it with `personId`.

## Relationships

### This model points to

| Field | Points to |
| --- | --- |
| `tenantIds[]` | OrganizationModel |

### Pointed to by

| Model | Field |
| --- | --- |
| ImportRowModel | `result.personId` |
| IssuedDocumentModel | `signatories[].personId` |
| StudentModel | `personId` |
| UserModel | `personId` |
| AdmissionApplicationModel | `personId` |
| InitialStudentRegistrationModel | `personId` |
| RegistrationExceptionRequestModel | `personId` |

See `CONFUSING_FIELDS.md` in this folder for fields that are easy to misread.
