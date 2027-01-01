// The numbers the system gives to records. RecordNumberFormatModel.numberType
// and RecordNumberCounterModel.numberType accept only these keys. Student
// numbers are not here: they are imported from the university.
//
// model, field: where the finished number is saved.
// prefix: used until the tenant saves its own RecordNumberFormat.
const RECORD_NUMBER_TYPES = {
  disciplinary_case: { model: "DisciplinaryCaseModel", field: "caseNumber", prefix: "DIS" },
  readmission_request: { model: "ReadmissionRequestModel", field: "requestNumber", prefix: "RA" },
  grade_change_request: { model: "GradeChangeRequestModel", field: "requestNumber", prefix: "GC" },
  credit_recognition: { model: "AcademicCreditRecognitionModel", field: "requestNumber", prefix: "CR" },
  registration_exception: { model: "RegistrationExceptionRequestModel", field: "requestNumber", prefix: "REX" },
  document_request: { model: "DocumentIssuanceRequestModel", field: "requestNumber", prefix: "DOC" },
  service_request: { model: "StudentServiceRequestModel", field: "requestNumber", prefix: "SR" },
  admission_application: { model: "AdmissionApplicationModel", field: "applicationNumber", prefix: "APP" },
  graduation_application: { model: "GraduationApplicationModel", field: "applicationNumber", prefix: "GR" },
  housing_application: { model: "HousingApplicationModel", field: "applicationNumber", prefix: "HA" },
  program_enrollment: { model: "StudentProgramEnrollmentModel", field: "enrollmentNumber", prefix: "ENR" },
  student_invoice: { model: "StudentInvoiceModel", field: "invoiceNumber", prefix: "INV" },
  sponsor_invoice: { model: "StudentInvoiceModel", field: "invoiceNumber", prefix: "SPI" },
  payment: { model: "PaymentModel", field: "paymentNumber", prefix: "RCT" },
  transcript: { model: "IssuedDocumentModel", field: "documentNumber", prefix: "TR" },
  degree_certificate: { model: "IssuedDocumentModel", field: "documentNumber", prefix: "DEG" },
  temporary_certificate: { model: "IssuedDocumentModel", field: "documentNumber", prefix: "TMP" },
  registration_slip: { model: "IssuedDocumentModel", field: "documentNumber", prefix: "RS" },
  other_document: { model: "IssuedDocumentModel", field: "documentNumber", prefix: "OD" },
};

module.exports = { RECORD_NUMBER_TYPES };
