# PersonModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. Person, User, Student and UserPosition

| Model | It is | How many per human |
| --- | --- | --- |
| Person | the human | one |
| User | their login | none or one |
| Student | their student identity at one university | one per university |
| UserPosition | a job they hold | any number |

A newly imported lecturer can have a Person and no User yet.

## 2. `fyadaNumber` is a spelling mistake you must keep

The number is spelled `fyada`, while the date is spelled `fayda` (`faydaVerifiedAt`). Queries with the correct spelling silently find nothing.

## 3. `phoneNumbers` holds one number

The name is plural but the type is plain text. Do not store a list or separate several numbers with commas; the phone search would stop working.

## 4. `tenantIds` is not a membership

It answers "may this university see this person?". Login access is TenantMembership. Someone imported as staff has the tenant here before any membership exists.

## 5. Changing the signature does not change old documents

IssuedDocument copies the signature when a document is issued. Later changes affect only new documents.

## 6. Email, phone, Fayda number, gender and birth date are required

An import with a missing Fayda number or email fails. Because both must be unique, a shared placeholder such as "N/A" works only for the first person.
