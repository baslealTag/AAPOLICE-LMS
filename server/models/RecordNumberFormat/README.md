# RecordNumberFormatModel

How a university writes the numbers the system gives to its records, such as `DIS-2026-0001` for a disciplinary case. There is one record for each kind of number.

## Who uses it and when

- **An administrator** chooses the prefix, the year and the number of digits, usually once at the start.
- **The system** reads it each time it gives a new record its number.

## Example

```js
{ tenantId: aastu, numberType: "disciplinary_case", prefix: "DIS", year: "gregorian", digits: 4 }
```

The number is built from three parts: **prefix**, **year** and **next number**, with a dash between them.

| `prefix` | `year` | `digits` | First number in 2026 |
| --- | --- | --- | --- |
| `DIS` | `gregorian` | 4 | `DIS-2026-0001` |
| `DIS` | `ethiopian` | 4 | `DIS-2019-0001` from Meskerem 2019 |
| `DIS` | `none` | 6 | `DIS-000001` |
| `AASTU-TR` | `gregorian` | 5 | `AASTU-TR-2026-00001` |

## Fields

A blank **Required** cell means the schema accepts the record without the field; the controller may still demand it. `createdAt` and `updatedAt` are added automatically.

| Field | Type / allowed values | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `tenantId` | id of [OrganizationModel](../Organization/README.md) | yes |  | The organization (university) that owns this record. Controllers take it from the signed-in session, never from the request body, and filter every query by it. |
| `numberType` | `disciplinary_case` \| `readmission_request` \| `grade_change_request` \| `credit_recognition` \| `registration_exception` \| `document_request` \| `service_request` \| `admission_application` \| `graduation_application` \| `housing_application` \| `program_enrollment` \| `student_invoice` \| `sponsor_invoice` \| `payment` \| `transcript` \| `degree_certificate` \| `temporary_certificate` \| `registration_slip` \| `other_document` | yes |  | Kind of number. See the table below. |
| `prefix` | text (uppercased), at most 20 characters | yes |  | Text at the start. Letters and digits, with a dash only between parts. **Do not type the last dash**; the system adds it. |
| `year` | `gregorian` \| `ethiopian` \| `none` |  | `gregorian` | Which year to show. With a year, counting starts again at 1 every year. |
| `digits` | whole number, 3 to 10 |  | `4` | Shortest length of the number, filled with zeros. |
| `createdBy` | id of [UserModel](../User/README.md) |  |  | The user account that created the record. |

### Kinds of number

The list is code, in [utils/recordNumberTypes.js](../../utils/recordNumberTypes.js). The prefix there is used until the university saves its own.

| `numberType` | Prefix at first | Saved in | Field |
| --- | --- | --- | --- |
| `disciplinary_case` | `DIS` | [DisciplinaryCaseModel](../DisciplinaryCase/README.md) | `caseNumber` |
| `readmission_request` | `RA` | [ReadmissionRequestModel](../ReadmissionRequest/README.md) | `requestNumber` |
| `grade_change_request` | `GC` | [GradeChangeRequestModel](../GradeChangeRequest/README.md) | `requestNumber` |
| `credit_recognition` | `CR` | [AcademicCreditRecognitionModel](../AcademicCreditRecognition/README.md) | `requestNumber` |
| `registration_exception` | `REX` | [RegistrationExceptionRequestModel](../RegistrationExceptionRequest/README.md) | `requestNumber` |
| `document_request` | `DOC` | [DocumentIssuanceRequestModel](../DocumentIssuanceRequest/README.md) | `requestNumber` |
| `service_request` | `SR` | [StudentServiceRequestModel](../StudentServiceRequest/README.md) | `requestNumber` |
| `admission_application` | `APP` | [AdmissionApplicationModel](../AdmissionApplication/README.md) | `applicationNumber` |
| `graduation_application` | `GR` | [GraduationApplicationModel](../GraduationApplication/README.md) | `applicationNumber` |
| `housing_application` | `HA` | [HousingApplicationModel](../HousingApplication/README.md) | `applicationNumber` |
| `program_enrollment` | `ENR` | [StudentProgramEnrollmentModel](../StudentProgramEnrollment/README.md) | `enrollmentNumber` |
| `student_invoice` | `INV` | [StudentInvoiceModel](../StudentInvoice/README.md) | `invoiceNumber` |
| `sponsor_invoice` | `SPI` | [StudentInvoiceModel](../StudentInvoice/README.md) | `invoiceNumber` |
| `payment` | `RCT` | [PaymentModel](../Payment/README.md) | `paymentNumber` |
| `transcript` | `TR` | [IssuedDocumentModel](../IssuedDocument/README.md) | `documentNumber` |
| `degree_certificate` | `DEG` | [IssuedDocumentModel](../IssuedDocument/README.md) | `documentNumber` |
| `temporary_certificate` | `TMP` | [IssuedDocumentModel](../IssuedDocument/README.md) | `documentNumber` |
| `registration_slip` | `RS` | [IssuedDocumentModel](../IssuedDocument/README.md) | `documentNumber` |
| `other_document` | `OD` | [IssuedDocumentModel](../IssuedDocument/README.md) | `documentNumber` |

An issued document has one kind for each sort of document, and an invoice has one for students and one for sponsors, because their numbers start differently.

Student numbers, such as `ETS0123/16`, are not here. They are imported from the university.

## Indexes and uniqueness

| Index | Kind | What it means |
| --- | --- | --- |
| `tenantId`, `numberType` | **Unique** | One format for each kind of number. |
| `tenantId`, `prefix` | **Unique** | Two kinds never share a prefix, so a number shows what it belongs to. |

The schema uses optimistic concurrency: if two people load the same record and both save, the second save fails with a version error instead of silently overwriting the first.

## Relationships

**This model points to**

| Field | Model |
| --- | --- |
| `tenantId` | [OrganizationModel](../Organization/README.md) |
| `createdBy` | [UserModel](../User/README.md) |

**Pointed to by**

No model. The last number used is in [RecordNumberCounterModel](../RecordNumberCounter/README.md), found by the same `tenantId` and `numberType`.

## Rules the schema does not enforce

MongoDB will accept records that break these rules, so controllers and services must check them.

- Save the finished number on the record. Never build it again when showing it.
- A change applies only to new records. Old ones keep their number.
- A new prefix must also differ from the first prefixes of the kinds that have no format yet.
- Do not give a kind a prefix that another kind used before.
- Write every change to the audit log.

## See also

- [Fields that might confuse you](CONFUSING_FIELDS.md)
- [RecordNumberCounterModel](../RecordNumberCounter/README.md)
