# GraduationApplicationModel: fields that might confuse you

Plain field-by-field descriptions are in [README.md](README.md). This page covers only the parts that are easy to get wrong.

## 1. Audit, clearance, decision, conferral

| Step | Question | By |
| --- | --- | --- |
| `audit` | Are courses, credits and CGPA complete? | system |
| `clearances` | Does the student owe any office something? | offices |
| `decision` | May the student graduate? | people |
| `conferral` | The degree is given | registrar |

## 2. One application per award level

An integrated BSc+MSc student applies twice, once per `academicLevelId`.

## 3. `awardProgramId` can differ from the first program

A student who entered "Engineering" and was placed in Mechanical graduates from Mechanical.

## 4. Clearance and hold

A clearance is a sign-off for this graduation. A StudentHold blocks services at any time. A blocked clearance can point to the hold.

## 5. `certificateName` does not change the Person

It is only the text for the certificate.

## 6. Two certificate fields

`conferral.temporaryCertificateDocumentId` is given while a debt remains. `conferral.certificateDocumentId` is always the final one.
