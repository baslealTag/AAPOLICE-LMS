# Model relationship map

How the 115 models in `server/models/` point to each other. Each model's own `README.md` explains its fields; this page is the overview.

To keep the tables short, three fields that most models share are not listed:

| Field | Points to | Meaning |
| --- | --- | --- |
| `tenantId` | [OrganizationModel](Organization/README.md) | The university that owns the record |
| `createdBy` | [UserModel](User/README.md) | Who created the record |
| `importBatchId` | [ImportBatchModel](ImportBatch/README.md) | The Excel import that created it |

`[]` after a field name means a list. "or" means the record can point to different models; a second field stores which one.

## Models by area

### Organization, people and access

| Model | Purpose |
| --- | --- |
| [OrganizationModel](Organization/README.md) | A tenant: one institution using the system, for example AASTU. |
| [OrganizationUnitTypeModel](OrganizationUnitType/README.md) | The kinds of units a university has (Campus, College, Department, Office) and which kind may sit under which. |
| [OrganizationUnitModel](OrganizationUnit/README.md) | One part of a university: a campus, college, school, department or office. |
| [OrganizationIntegrationModel](OrganizationIntegration/README.md) | A tenant's connection to one outside system, such as a ministry portal or payment provider. |
| [TenantConnectionModel](TenantConnection/README.md) | An agreement between two universities to share specific data, such as letting one read the other's course list. |
| [TenantMembershipModel](TenantMembership/README.md) | Says that a login account belongs to a university. |
| [UserModel](User/README.md) | A login account. |
| [PersonModel](Person/README.md) | The real human being: name, contacts, national ID, birth date, address and signature. |
| [UserPositionModel](UserPosition/README.md) | One staff appointment: a person holding a job in a unit, such as "Lecturer, Mechanical Engineering". |
| [StaffAccessModel](StaffAccess/README.md) | Gives a member of a university their staff permissions: a set of permission groups, plus individual extras, minus individual restrictions. |
| [PermissionModel](Permission/README.md) | One action the system can allow or refuse, such as `view_users` or `approve_registration`. |
| [PermissionCategoryModel](PermissionCategory/README.md) | A heading that groups permissions on the administration screen, such as Registration, Grades or Users. |
| [GroupModel](Group/README.md) | A named bundle of permissions, what many systems call a role. |
| [DelegationModel](Delegation/README.md) | A formal, time-limited hand-over of some permissions from the holder of a position to another user, usually backed by a letter. |
| [PlatformSessionModel](PlatformSession/README.md) | A signed-in session at platform level, for super admins and other users working outside any single university. |
| [ActiveSessionModel](ActiveSession/README.md) | A signed-in session inside one university, through one membership, for either the student or the staff portal. |
| [IPModel](IP/README.md) | An allow or block rule for one network address in one university. |
| [AuditLogModel](Audit/README.md) | A permanent record of who did what, to which record, when, and whether it worked. |

### Workflows, forms, imports, notices and letterheads

| Model | Purpose |
| --- | --- |
| [WorkflowDefinitionModel](WorkflowDefinition/README.md) | One version of an approval route: which offices must approve, in which order, and when they must attach a document. |
| [WorkflowInstanceModel](WorkflowInstance/README.md) | One running approval for one record, for example the approval of Abebe's add/drop request. |
| [WorkflowTaskModel](WorkflowTask/README.md) | One office's part in a running approval: who should decide a given step, and what they decided. |
| [FormDefinitionModel](FormDefinition/README.md) | One version of a form that administrators design themselves: its questions, choices and limits. |
| [FormSubmissionModel](FormSubmission/README.md) | One person's answers to one version of a form, with optional reason and evidence files. |
| [ImportTargetModel](ImportTarget/README.md) | Describes one kind of data that can be imported from Excel, such as students or staff, and the fields it accepts. |
| [ImportTemplateModel](ImportTemplate/README.md) | Says how the columns of one spreadsheet layout match the fields of an import target. |
| [ImportBatchModel](ImportBatch/README.md) | One uploaded Excel file and how its import went: which template was used, how many rows succeeded, and where the error report is. |
| [ImportRowModel](ImportRow/README.md) | One line of an imported file: the cleaned values, any errors, and which records it created or changed. |
| [NotificationModel](Notification/README.md) | One message to one member of a university, sent in the app, by email or by SMS, with its delivery status. |
| [CMSContentModel](CMSContent/README.md) | One revision of a page, news item, announcement or FAQ shown on the public site or in the portals. |
| [LetterHeaderFooterVersionModel](LetterHeaderFooterVersion/README.md) | One version of a university letterhead: the header, footer and watermark images, and which documents and student intakes it is for. |
| [StampModel](Stamp/README.md) | A stamp image belonging to the university or to one of its offices, used on official papers. |
| [DocumentRevocationModel](DocumentRevocation/README.md) | Records that an issued document was cancelled: which one, by whom, when and why. |
| [RecordNumberFormatModel](RecordNumberFormat/README.md) | How a university writes the numbers of its records, such as `DIS-2026-0001` for a disciplinary case. |
| [RecordNumberCounterModel](RecordNumberCounter/README.md) | The last number used for one kind of record in one year. Written only by the system. |
| [ProductModel](Product/README.md) | A sample product record with name, stock code, price and stock count. |

### Academic structure, policies and campaigns

| Model | Purpose |
| --- | --- |
| [AcademicYearModel](AcademicYear/README.md) | One academic year in one calendar of a university, such as "2026-2027, regular". |
| [AcademicTermModel](AcademicTerm/README.md) | One teaching term (semester) inside an academic year, with its dates and calendar events such as registration week and exams. |
| [CourseModel](Course/README.md) | The permanent identity of a course: its code (MATH201) and the department that owns it. |
| [CourseVersionModel](CourseVersion/README.md) | One edition of a course's content: title, contact hours, learning outcomes and syllabus. |
| [AcademicLevelModel](AcademicLevel/README.md) | The broad level of study: TVET, undergraduate, postgraduate, PhD. |
| [CohortModel](Cohort/README.md) | An intake: the group of students admitted together, such as "September 2026 intake". |
| [StudyModeModel](StudyMode/README.md) | How students attend: regular, extension, evening, weekend, distance. |
| [ProgramModel](Program/README.md) | Something a student can be admitted to or placed in, such as "BSc in Mechanical Engineering", or a common first stage such as "Engineering". |
| [ProgramTypeModel](ProgramType/README.md) | The kind of program: Degree, Diploma, Certificate, TVET, Short Course. |
| [ProgramPathwayVersionModel](ProgramPathwayVersion/README.md) | The published set of rules for **one decision point**: students now in program X may move to these programs. |
| [ProgramPathwayModel](ProgramPathway/README.md) | One allowed move between two programs, inside one pathway version. |
| [PathwayChoiceWindowModel](PathwayChoiceWindow/README.md) | A period in which certain students choose their next program, such as "department selection 2027". |
| [CurriculumVersionModel](CurriculumVersion/README.md) | One version of a program's course list: which courses a student must pass, how many credits each gives, what must be passed first, and how many credits are needed to finish. |
| [GradingScaleVersionModel](GradingScaleVersion/README.md) | One version of the table that turns a score into a letter grade and grade points, plus special grades such as Incomplete. |
| [AcademicPolicyVersionModel](AcademicPolicyVersion/README.md) | One version of the university's academic rules: credit limits, when an advisor must agree, how GPA is worked out, when a student is on probation, and what is needed to graduate. |
| [EnrollmentGroupTypeModel](EnrollmentGroupType/README.md) | The reason two or more of a student's enrollments are linked: fast-track, dual degree, joint degree, concurrent study. |
| [RegistrationCampaignModel](RegistrationCampaign/README.md) | A registration event for new or continuing students: who it is for, which windows open when, and which staff review the requests. |
| [RegistrationExceptionRequestModel](RegistrationExceptionRequest/README.md) | A request to let **one named person** act after a window has closed, for example to register late because of illness. |

### Students, admission, registration and teaching

| Model | Purpose |
| --- | --- |
| [StudentModel](Student/README.md) | A person's student identity at one university. |
| [StudentIdentifierModel](StudentIdentifier/README.md) | A student number, such as `ETS0123/16`, given to a student, with the rule it was issued under and how long it is valid. |
| [StudentEnrollmentGroupModel](StudentEnrollmentGroup/README.md) | Links two or more program enrollments of **one student** that belong together, for example the two halves of a dual degree. |
| [StudentProgramEnrollmentModel](StudentProgramEnrollment/README.md) | One admission of a student to one program. |
| [StudentProgramPlacementModel](StudentProgramPlacement/README.md) | One stage in a student's path inside an enrollment. |
| [StudentPathwayChoiceModel](StudentPathwayChoice/README.md) | One student's answer in a choice window: the programs they want, in order, and which one they finally got. |
| [AdmissionApplicationModel](AdmissionApplication/README.md) | One person's application to study: the programs they want in order, their earlier education, the review, and the decision. |
| [InitialStudentRegistrationModel](InitialStudentRegistration/README.md) | An admitted applicant's first registration: identity check, required steps and approval. |
| [CourseOfferingModel](CourseOffering/README.md) | One course taught in one term to one section, for example "MATH201, Semester 1, Section A, 60 seats". |
| [TeachingAssignmentModel](TeachingAssignment/README.md) | Says that a staff member teaches, assists or marks one course offering, and exactly what they are allowed to do in it. |
| [StudentAdvisingAssignmentModel](StudentAdvisingAssignment/README.md) | Says which staff member advises which students. |
| [StudentClassGroupModel](StudentClassGroup/README.md) | A class of students who study together in one term, such as "Mechanical Engineering Year 2, Class A, Semester 1 2026". |
| [StudentTermRegistrationModel](StudentTermRegistration/README.md) | One student's registration for one term in one program: their class, their credit limit, the approval, and the registration slip. |

### Course selection, timetable, e-learning and assessment

| Model | Purpose |
| --- | --- |
| [CourseSelectionRequestModel](CourseSelectionRequest/README.md) | A student's request to change their courses in a term: choose a custom load, add courses, or drop courses. |
| [StudentCourseRegistrationModel](StudentCourseRegistration/README.md) | A student really enrolled in one section of a course. |
| [LearningSpaceModel](LearningSpace/README.md) | A place where teaching or exams happen: a classroom, lab, lecture hall or online room. |
| [TimetableEntryModel](TimetableEntry/README.md) | A repeating weekly slot of a course section: "Monday 08:30 to 10:00, Room B-204". |
| [ClassSessionModel](ClassSession/README.md) | One real class meeting on one date: "MATH201 A, 14 September 2026, 08:30". |
| [AttendanceRecordModel](AttendanceRecord/README.md) | One student's attendance in one class session: present, late, absent or excused, with every later correction. |
| [ELearningCourseModel](ELearningCourse/README.md) | The online workspace of one course section. |
| [CourseTeachingPlanModel](CourseTeachingPlan/README.md) | The teaching plan of a course section: units in order, their topics, dates and activities, and the learning outcomes they cover. |
| [CourseLearningMaterialModel](CourseLearningMaterial/README.md) | One learning resource in a course workspace: a file, link, note, reading or video, with its versions and visibility. |
| [QuestionBankModel](QuestionBank/README.md) | A collection of reusable questions belonging to a department, with rules about who may use it. |
| [QuestionModel](Question/README.md) | One version of one question, in one language: text, choices, marks, and the hidden answer key. |
| [AssessmentSchemeVersionModel](AssessmentSchemeVersion/README.md) | How the final mark of a course section is made up: quizzes 20%, mid exam 30%, final exam 50%, for example, and how several quizzes are combined. |
| [AssessmentModel](Assessment/README.md) | One quiz, test, exam, assignment or practice activity in a course section. |
| [AssessmentVersionModel](AssessmentVersion/README.md) | The full setup of an assessment: questions, marks, opening times, time limit, attempts, lateness and what students see afterwards. |
| [StudentAssessmentAssignmentModel](StudentAssessmentAssignment/README.md) | Gives one assessment to one student, with any personal arrangement such as extra time. |
| [AssessmentAttemptModel](AssessmentAttempt/README.md) | One student's try at an assessment: the exact paper they got, when they started, when they must finish, and how it ended. |
| [StudentAssessmentResponseModel](StudentAssessmentResponse/README.md) | A student's answer to one question in one attempt. |
| [AssessmentGradingRecordModel](AssessmentGradingRecord/README.md) | The marks given to one answer, by the system or a person. |
| [AssessmentResultModel](AssessmentResult/README.md) | The total of one attempt: marks, penalty, whether marking is finished, and what the student may see. |

### Grades, graduation, documents, fees, housing and services

| Model | Purpose |
| --- | --- |
| [CourseResultModel](CourseResult/README.md) | The student's official grade in one course. |
| [GradeReportSubmissionModel](GradeReportSubmission/README.md) | One course section's grade sheet, sent by the instructor for approval. |
| [GradeChangeRequestModel](GradeChangeRequest/README.md) | A request to change one approved course grade: a student's appeal, an instructor's correction, or finishing an Incomplete. |
| [StudentAcademicStandingModel](StudentAcademicStanding/README.md) | A student's GPA, academic standing and yearly progress in one program at the end of one term. |
| [DisciplinaryCaseModel](DisciplinaryCase/README.md) | One accusation of misconduct against a student: the hearing, the decision, the length of a suspension or the community service, and any appeal. |
| [ReadmissionRequestModel](ReadmissionRequest/README.md) | A student's request to come back to a program after a suspension or withdrawal, in a chosen term. |
| [AcademicCreditRecognitionModel](AcademicCreditRecognition/README.md) | A request to count earlier or outside study toward a student's program, course by course. |
| [GraduationApplicationModel](GraduationApplication/README.md) | A student's application to graduate: the automatic check of requirements, the sign-off of each office, the approval, and the award of the degree. |
| [StudentHoldModel](StudentHold/README.md) | A block on chosen services for a student until something is settled, such as an unpaid bill or an unreturned library book. |
| [IssuedDocumentModel](IssuedDocument/README.md) | An official document the university gave out, such as a transcript, registration slip, letter or receipt. |
| [TranscriptFormatVersionModel](TranscriptFormatVersion/README.md) | One version of a transcript's body layout: columns, grouping, GPA lines and signature places. |
| [DocumentIssuanceRequestModel](DocumentIssuanceRequest/README.md) | A request for an official document, followed from asking to delivery: payment, approval, creation and handing over. |
| [IssuedDocumentRenderModel](IssuedDocumentRender/README.md) | One PDF file made from an issued document. |
| [FeeScheduleVersionModel](FeeScheduleVersion/README.md) | One version of a price list: tuition, registration, housing, documents and other fees, with rules for installments, late fees and refunds. |
| [StudentInvoiceModel](StudentInvoice/README.md) | One bill to a student or applicant: what is charged, discounts, dates and what is still to pay. |
| [PaymentModel](Payment/README.md) | Money received from a student or sponsor, or paid back to a student. |
| [StudentAccountTransactionModel](StudentAccountTransaction/README.md) | One line in a student's account statement. |
| [FinancialPolicyVersionModel](FinancialPolicyVersion/README.md) | One version of a tenant's money rules: how each cost is treated, when a debt stops a registration, and which certificate a graduate with a debt receives. |
| [FinancialPolicyChangeRequestModel](FinancialPolicyChangeRequest/README.md) | One student's request to move to another fee program, and the record of the move when it is approved. |
| [StudentCostSharingAccountModel](StudentCostSharingAccount/README.md) | One student's cost-sharing agreement and debt for one program enrollment. |
| [StudentServiceChoiceModel](StudentServiceChoice/README.md) | A student's choice between university meals and a monthly cash allowance. |
| [StudentServiceCostModel](StudentServiceCost/README.md) | What one service cost for one student in one period, split into the part the government funds and the part the student owes. |
| [StudentAllowancePaymentModel](StudentAllowancePayment/README.md) | One student's cash allowance for one month, from calculation to bank transfer. |
| [CertificateDecisionModel](CertificateDecision/README.md) | One answer to "may this graduate receive this certificate?", refusals included. |
| [SponsorModel](Sponsor/README.md) | An organization or person that pays for students, such as an employer, a ministry or an NGO. |
| [StudentSponsorshipModel](StudentSponsorship/README.md) | One sponsor's promise to pay part of one enrollment's fees, for chosen semesters, years or dates. |
| [HousingRoomModel](HousingRoom/README.md) | One dormitory room with its beds. |
| [HousingApplicationModel](HousingApplication/README.md) | A student's request for a dormitory place for a year or a term. |
| [HousingAllocationModel](HousingAllocation/README.md) | One bed given to one student for one period, from reservation to check-out. |
| [StudentServiceRequestModel](StudentServiceRequest/README.md) | A general request to a student office, such as a new ID card, leave of absence, counselling or a repair. |

## What each model points to

### Organization, people and access

| Model | Field | Points to |
| --- | --- | --- |
| [OrganizationModel](Organization/README.md) | `parentOrg` | [OrganizationModel](Organization/README.md) |
| [OrganizationUnitTypeModel](OrganizationUnitType/README.md) | `allowedParentTypeIds[]` | [OrganizationUnitTypeModel](OrganizationUnitType/README.md) |
| [OrganizationUnitModel](OrganizationUnit/README.md) | `typeId` | [OrganizationUnitTypeModel](OrganizationUnitType/README.md) |
|  | `parentId` | [OrganizationUnitModel](OrganizationUnit/README.md) |
| [OrganizationIntegrationModel](OrganizationIntegration/README.md) | `permissionIds[]` | [PermissionModel](Permission/README.md) |
| [TenantConnectionModel](TenantConnection/README.md) | `requesterTenantId` | [OrganizationModel](Organization/README.md) |
|  | `targetTenantId` | [OrganizationModel](Organization/README.md) |
|  | `requestedBy` | [UserModel](User/README.md) |
|  | `approvedByTarget` | [UserModel](User/README.md) |
| [TenantMembershipModel](TenantMembership/README.md) | `userId` | [UserModel](User/README.md) |
|  | `studentId` | [StudentModel](Student/README.md) |
| [UserModel](User/README.md) | `personId` | [PersonModel](Person/README.md) |
| [PersonModel](Person/README.md) | `tenantIds[]` | [OrganizationModel](Organization/README.md) |
| [UserPositionModel](UserPosition/README.md) | `userID` | [UserModel](User/README.md) |
|  | `organizationUnitId` | [OrganizationUnitModel](OrganizationUnit/README.md) |
|  | `delegated_personnel` | [UserModel](User/README.md) |
|  | `assignedBy` | [UserModel](User/README.md) |
| [StaffAccessModel](StaffAccess/README.md) | `membershipId` | [TenantMembershipModel](TenantMembership/README.md) |
|  | `organizationUnitId` | [OrganizationUnitModel](OrganizationUnit/README.md) |
|  | `group[]` | [GroupModel](Group/README.md) |
|  | `addPrms[]` | [PermissionModel](Permission/README.md) |
|  | `restrictedPrms[]` | [PermissionModel](Permission/README.md) |
|  | `grantedBy` | [UserModel](User/README.md) |
| [PermissionModel](Permission/README.md) | `category` | [PermissionCategoryModel](PermissionCategory/README.md) |
| [GroupModel](Group/README.md) | `lstOfPrms[]` | [PermissionModel](Permission/README.md) |
| [DelegationModel](Delegation/README.md) | `fromPosition` | [UserPositionModel](UserPosition/README.md) |
|  | `organizationUnitId` | [OrganizationUnitModel](OrganizationUnit/README.md) |
|  | `delegator` | [UserModel](User/README.md) |
|  | `delegatee` | [UserModel](User/README.md) |
|  | `permissionIds[]` | [PermissionModel](Permission/README.md) |
|  | `revokedBy` | [UserModel](User/README.md) |
|  | `activatedBy` | [UserModel](User/README.md) |
|  | `rejectedBy` | [UserModel](User/README.md) |
| [PlatformSessionModel](PlatformSession/README.md) | `userId` | [UserModel](User/README.md) |
|  | `revokedBy` | [UserModel](User/README.md) |
| [ActiveSessionModel](ActiveSession/README.md) | `userId` | [UserModel](User/README.md) |
|  | `membershipId` | [TenantMembershipModel](TenantMembership/README.md) |
|  | `revokedBy` | [UserModel](User/README.md) |
| [AuditLogModel](Audit/README.md) | `targetTenantId` | [OrganizationModel](Organization/README.md) |
|  | `actorId` | [UserModel](User/README.md) |
|  | `actingForId` | [UserModel](User/README.md) |
|  | `delegationId` | [DelegationModel](Delegation/README.md) |

### Workflows, forms, imports, notices and letterheads

| Model | Field | Points to |
| --- | --- | --- |
| [WorkflowDefinitionModel](WorkflowDefinition/README.md) | `organizationUnitId` | [OrganizationUnitModel](OrganizationUnit/README.md) |
|  | `steps[].orgunitId` | [OrganizationUnitModel](OrganizationUnit/README.md) |
| [WorkflowInstanceModel](WorkflowInstance/README.md) | `definitionId` | [WorkflowDefinitionModel](WorkflowDefinition/README.md) |
|  | `requestedBy` | [UserModel](User/README.md) |
|  | `organizationUnitId` | [OrganizationUnitModel](OrganizationUnit/README.md) |
|  | `formSubmissionId` | [FormSubmissionModel](FormSubmission/README.md) |
|  | `reviewContext.campaignId` | [RegistrationCampaignModel](RegistrationCampaign/README.md) |
| [WorkflowTaskModel](WorkflowTask/README.md) | `instanceId` | [WorkflowInstanceModel](WorkflowInstance/README.md) |
|  | `orgunitId` | [OrganizationUnitModel](OrganizationUnit/README.md) |
|  | `assignedMembershipId` | [TenantMembershipModel](TenantMembership/README.md) |
|  | `assignedPositionId` | [UserPositionModel](UserPosition/README.md) |
|  | `decidedBy` | [UserModel](User/README.md) |
| [FormDefinitionModel](FormDefinition/README.md) | `previousVersionId` | [FormDefinitionModel](FormDefinition/README.md) |
| [FormSubmissionModel](FormSubmission/README.md) | `definitionId` | [FormDefinitionModel](FormDefinition/README.md) |
|  | `submittedBy` | [UserModel](User/README.md) |
|  | `previousSubmissionId` | [FormSubmissionModel](FormSubmission/README.md) |
| [ImportTemplateModel](ImportTemplate/README.md) | `targetId` | [ImportTargetModel](ImportTarget/README.md) |
| [ImportBatchModel](ImportBatch/README.md) | `templateId` | [ImportTemplateModel](ImportTemplate/README.md) |
|  | `importedBy` | [UserModel](User/README.md) |
| [ImportRowModel](ImportRow/README.md) | `batchId` | [ImportBatchModel](ImportBatch/README.md) |
|  | `result.studentIdentifierId` | [StudentIdentifierModel](StudentIdentifier/README.md) |
|  | `result.enrollmentGroupId` | [StudentEnrollmentGroupModel](StudentEnrollmentGroup/README.md) |
|  | `result.programEnrollmentId` | [StudentProgramEnrollmentModel](StudentProgramEnrollment/README.md) |
|  | `result.programPlacementId` | [StudentProgramPlacementModel](StudentProgramPlacement/README.md) |
|  | `result.personId` | [PersonModel](Person/README.md) |
|  | `result.studentId` | [StudentModel](Student/README.md) |
|  | `result.appointmentId` | [UserPositionModel](UserPosition/README.md) |
| [NotificationModel](Notification/README.md) | `recipientMembershipId` | [TenantMembershipModel](TenantMembership/README.md) |
| [CMSContentModel](CMSContent/README.md) | `organizationUnitId` | [OrganizationUnitModel](OrganizationUnit/README.md) |
|  | `workflowInstanceId` | [WorkflowInstanceModel](WorkflowInstance/README.md) |
|  | `publishedBy` | [UserModel](User/README.md) |
| [LetterHeaderFooterVersionModel](LetterHeaderFooterVersion/README.md) | `organizationUnitId` | [OrganizationUnitModel](OrganizationUnit/README.md) |
|  | `cohortIds[]` | [CohortModel](Cohort/README.md) |
| [StampModel](Stamp/README.md) | `organizationId` | [OrganizationModel](Organization/README.md) |
|  | `organizationUnitId` | [OrganizationUnitModel](OrganizationUnit/README.md) |
| [DocumentRevocationModel](DocumentRevocation/README.md) | `documentId` | [IssuedDocumentModel](IssuedDocument/README.md) |
|  | `revokedBy` | [UserModel](User/README.md) |

### Academic structure, policies and campaigns

| Model | Field | Points to |
| --- | --- | --- |
| [AcademicYearModel](AcademicYear/README.md) | `organizationUnitId` | [OrganizationUnitModel](OrganizationUnit/README.md) |
|  | `studyModeIds[]` | [StudyModeModel](StudyMode/README.md) |
|  | `academicLevelIds[]` | [AcademicLevelModel](AcademicLevel/README.md) |
| [AcademicTermModel](AcademicTerm/README.md) | `academicYearId` | [AcademicYearModel](AcademicYear/README.md) |
| [CourseModel](Course/README.md) | `organizationUnitId` | [OrganizationUnitModel](OrganizationUnit/README.md) |
|  | `currentVersionId` | [CourseVersionModel](CourseVersion/README.md) |
| [CourseVersionModel](CourseVersion/README.md) | `courseId` | [CourseModel](Course/README.md) |
|  | `academicLevelIds[]` | [AcademicLevelModel](AcademicLevel/README.md) |
|  | `previousVersionId` | [CourseVersionModel](CourseVersion/README.md) |
| [ProgramModel](Program/README.md) | `academicLevels[]` | [AcademicLevelModel](AcademicLevel/README.md) |
|  | `programType` | [ProgramTypeModel](ProgramType/README.md) |
|  | `organizationUnitId` | [OrganizationUnitModel](OrganizationUnit/README.md) |
| [ProgramPathwayVersionModel](ProgramPathwayVersion/README.md) | `entryProgramId` | [ProgramModel](Program/README.md) |
|  | `decisionProgramId` | [ProgramModel](Program/README.md) |
|  | `supersedesVersionId` | [ProgramPathwayVersionModel](ProgramPathwayVersion/README.md) |
| [ProgramPathwayModel](ProgramPathway/README.md) | `versionId` | [ProgramPathwayVersionModel](ProgramPathwayVersion/README.md) |
|  | `fromProgramId` | [ProgramModel](Program/README.md) |
|  | `toProgramId` | [ProgramModel](Program/README.md) |
| [PathwayChoiceWindowModel](PathwayChoiceWindow/README.md) | `organizationUnitId` | [OrganizationUnitModel](OrganizationUnit/README.md) |
|  | `entryProgramId` | [ProgramModel](Program/README.md) |
|  | `decisionProgramId` | [ProgramModel](Program/README.md) |
|  | `pathwayVersionId` | [ProgramPathwayVersionModel](ProgramPathwayVersion/README.md) |
|  | `formDefinitionId` | [FormDefinitionModel](FormDefinition/README.md) |
|  | `approvalWorkflowDefinitionId` | [WorkflowDefinitionModel](WorkflowDefinition/README.md) |
|  | `choiceWorkflowDefinitionId` | [WorkflowDefinitionModel](WorkflowDefinition/README.md) |
|  | `cohortIds[]` | [CohortModel](Cohort/README.md) |
|  | `excludedEnrollments[].enrollmentId` | [StudentProgramEnrollmentModel](StudentProgramEnrollment/README.md) |
|  | `targetEnrollmentId` | [StudentProgramEnrollmentModel](StudentProgramEnrollment/README.md) |
|  | `options[].pathwayId` | [ProgramPathwayModel](ProgramPathway/README.md) |
|  | `options[].programId` | [ProgramModel](Program/README.md) |
|  | `approvalWorkflowInstanceId` | [WorkflowInstanceModel](WorkflowInstance/README.md) |
| [CurriculumVersionModel](CurriculumVersion/README.md) | `programId` | [ProgramModel](Program/README.md) |
|  | `academicLevelIds[]` | [AcademicLevelModel](AcademicLevel/README.md) |
|  | `studyModeIds[]` | [StudyModeModel](StudyMode/README.md) |
|  | `requirements[].courseVersionId` | [CourseVersionModel](CourseVersion/README.md) |
|  | `requirements[].academicLevelId` | [AcademicLevelModel](AcademicLevel/README.md) |
|  | `requirements[].prerequisites[].courseId` | [CourseModel](Course/README.md) |
|  | `requirements[].prerequisites[].acceptedCourseVersionIds[]` | [CourseVersionModel](CourseVersion/README.md) |
|  | `requirements[].corequisiteCourseIds[]` | [CourseModel](Course/README.md) |
|  | `previousVersionId` | [CurriculumVersionModel](CurriculumVersion/README.md) |
| [GradingScaleVersionModel](GradingScaleVersion/README.md) | `previousVersionId` | [GradingScaleVersionModel](GradingScaleVersion/README.md) |
| [AcademicPolicyVersionModel](AcademicPolicyVersion/README.md) | `organizationUnitId` | [OrganizationUnitModel](OrganizationUnit/README.md) |
|  | `programIds[]` | [ProgramModel](Program/README.md) |
|  | `academicLevelIds[]` | [AcademicLevelModel](AcademicLevel/README.md) |
|  | `studyModeIds[]` | [StudyModeModel](StudyMode/README.md) |
|  | `campusIds[]` | [OrganizationUnitModel](OrganizationUnit/README.md) |
|  | `gradingScaleVersionId` | [GradingScaleVersionModel](GradingScaleVersion/README.md) |
|  | `creditLoadRules.underloadWorkflowDefinitionId` | [WorkflowDefinitionModel](WorkflowDefinition/README.md) |
|  | `creditLoadRules.overloadWorkflowDefinitionId` | [WorkflowDefinitionModel](WorkflowDefinition/README.md) |
|  | `readmissionRules.workflowDefinitionId` | [WorkflowDefinitionModel](WorkflowDefinition/README.md) |
|  | `previousVersionId` | [AcademicPolicyVersionModel](AcademicPolicyVersion/README.md) |
| [RegistrationCampaignModel](RegistrationCampaign/README.md) | `organizationUnitId` | [OrganizationUnitModel](OrganizationUnit/README.md) |
|  | `academicTermId` | [AcademicTermModel](AcademicTerm/README.md) |
|  | `cohortIds[]` | [CohortModel](Cohort/README.md) |
|  | `programIds[]` | [ProgramModel](Program/README.md) |
|  | `academicLevelIds[]` | [AcademicLevelModel](AcademicLevel/README.md) |
|  | `studyModeIds[]` | [StudyModeModel](StudyMode/README.md) |
|  | `campusIds[]` | [OrganizationUnitModel](OrganizationUnit/README.md) |
|  | `targetEnrollmentId` | [StudentProgramEnrollmentModel](StudentProgramEnrollment/README.md) |
|  | `windows[].formDefinitionId` | [FormDefinitionModel](FormDefinition/README.md) |
|  | `windows[].reviewAssignment.workflowDefinitionId` | [WorkflowDefinitionModel](WorkflowDefinition/README.md) |
|  | `windows[].reviewAssignment.groups[].workflowDefinitionId` | [WorkflowDefinitionModel](WorkflowDefinition/README.md) |
|  | `windows[].reviewAssignment.groups[].stepAssignments[].approverOrgUnitIds[]` | [OrganizationUnitModel](OrganizationUnit/README.md) |
|  | `approvalWorkflowDefinitionId` | [WorkflowDefinitionModel](WorkflowDefinition/README.md) |
|  | `approvalWorkflowInstanceId` | [WorkflowInstanceModel](WorkflowInstance/README.md) |
|  | `previousVersionId` | [RegistrationCampaignModel](RegistrationCampaign/README.md) |
| [RegistrationExceptionRequestModel](RegistrationExceptionRequest/README.md) | `campaignId` | [RegistrationCampaignModel](RegistrationCampaign/README.md) |
|  | `personId` | [PersonModel](Person/README.md) |
|  | `admissionApplicationId` | [AdmissionApplicationModel](AdmissionApplication/README.md) |
|  | `targetEnrollmentId` | [StudentProgramEnrollmentModel](StudentProgramEnrollment/README.md) |
|  | `requestedBy` | [UserModel](User/README.md) |
|  | `workflowDefinitionId` | [WorkflowDefinitionModel](WorkflowDefinition/README.md) |
|  | `workflowInstanceId` | [WorkflowInstanceModel](WorkflowInstance/README.md) |
|  | `usage.subjectId` | [AdmissionApplicationModel](AdmissionApplication/README.md) or [InitialStudentRegistrationModel](InitialStudentRegistration/README.md) or [StudentTermRegistrationModel](StudentTermRegistration/README.md) |
|  | `cancelledBy` | [UserModel](User/README.md) |

### Students, admission, registration and teaching

| Model | Field | Points to |
| --- | --- | --- |
| [StudentModel](Student/README.md) | `personId` | [PersonModel](Person/README.md) |
| [StudentIdentifierModel](StudentIdentifier/README.md) | `studentId` | [StudentModel](Student/README.md) |
| [StudentEnrollmentGroupModel](StudentEnrollmentGroup/README.md) | `studentId` | [StudentModel](Student/README.md) |
|  | `groupTypeId` | [EnrollmentGroupTypeModel](EnrollmentGroupType/README.md) |
| [StudentProgramEnrollmentModel](StudentProgramEnrollment/README.md) | `studentId` | [StudentModel](Student/README.md) |
|  | `studentIdentifierId` | [StudentIdentifierModel](StudentIdentifier/README.md) |
|  | `enrollmentGroupId` | [StudentEnrollmentGroupModel](StudentEnrollmentGroup/README.md) |
|  | `programId` | [ProgramModel](Program/README.md) |
|  | `curriculumVersionId` | [CurriculumVersionModel](CurriculumVersion/README.md) |
|  | `academicPolicyVersionId` | [AcademicPolicyVersionModel](AcademicPolicyVersion/README.md) |
|  | `pathwayVersionId` | [ProgramPathwayVersionModel](ProgramPathwayVersion/README.md) |
|  | `campusId` | [OrganizationUnitModel](OrganizationUnit/README.md) |
|  | `cohortId` | [CohortModel](Cohort/README.md) |
|  | `studyModeId` | [StudyModeModel](StudyMode/README.md) |
|  | `previousEnrollmentId` | [StudentProgramEnrollmentModel](StudentProgramEnrollment/README.md) |
| [StudentProgramPlacementModel](StudentProgramPlacement/README.md) | `enrollmentId` | [StudentProgramEnrollmentModel](StudentProgramEnrollment/README.md) |
|  | `curriculumVersionId` | [CurriculumVersionModel](CurriculumVersion/README.md) |
|  | `academicPolicyVersionId` | [AcademicPolicyVersionModel](AcademicPolicyVersion/README.md) |
|  | `previousPlacementId` | [StudentProgramPlacementModel](StudentProgramPlacement/README.md) |
|  | `pathwayId` | [ProgramPathwayModel](ProgramPathway/README.md) |
|  | `workflowInstanceId` | [WorkflowInstanceModel](WorkflowInstance/README.md) |
|  | `studentChoiceId` | [StudentPathwayChoiceModel](StudentPathwayChoice/README.md) |
| [StudentPathwayChoiceModel](StudentPathwayChoice/README.md) | `windowId` | [PathwayChoiceWindowModel](PathwayChoiceWindow/README.md) |
|  | `enrollmentId` | [StudentProgramEnrollmentModel](StudentProgramEnrollment/README.md) |
|  | `currentPlacementId` | [StudentProgramPlacementModel](StudentProgramPlacement/README.md) |
|  | `workflowInstanceId` | [WorkflowInstanceModel](WorkflowInstance/README.md) |
| [AdmissionApplicationModel](AdmissionApplication/README.md) | `campaignId` | [RegistrationCampaignModel](RegistrationCampaign/README.md) |
|  | `registrationExceptionRequestId` | [RegistrationExceptionRequestModel](RegistrationExceptionRequest/README.md) |
|  | `personId` | [PersonModel](Person/README.md) |
|  | `applicantUserId` | [UserModel](User/README.md) |
|  | `submittedOnBehalfBy` | [UserModel](User/README.md) |
|  | `cohortId` | [CohortModel](Cohort/README.md) |
|  | `choices[].programId` | [ProgramModel](Program/README.md) |
|  | `choices[].academicLevelId` | [AcademicLevelModel](AcademicLevel/README.md) |
|  | `choices[].studyModeId` | [StudyModeModel](StudyMode/README.md) |
|  | `choices[].campusId` | [OrganizationUnitModel](OrganizationUnit/README.md) |
|  | `formSubmissionId` | [FormSubmissionModel](FormSubmission/README.md) |
|  | `workflowDefinitionId` | [WorkflowDefinitionModel](WorkflowDefinition/README.md) |
|  | `workflowInstanceId` | [WorkflowInstanceModel](WorkflowInstance/README.md) |
|  | `decision.decidedBy` | [UserModel](User/README.md) |
|  | `previousApplicationId` | [AdmissionApplicationModel](AdmissionApplication/README.md) |
| [InitialStudentRegistrationModel](InitialStudentRegistration/README.md) | `admissionApplicationId` | [AdmissionApplicationModel](AdmissionApplication/README.md) |
|  | `campaignId` | [RegistrationCampaignModel](RegistrationCampaign/README.md) |
|  | `registrationExceptionRequestId` | [RegistrationExceptionRequestModel](RegistrationExceptionRequest/README.md) |
|  | `personId` | [PersonModel](Person/README.md) |
|  | `userId` | [UserModel](User/README.md) |
|  | `placement.programId` | [ProgramModel](Program/README.md) |
|  | `placement.academicLevelId` | [AcademicLevelModel](AcademicLevel/README.md) |
|  | `placement.studyModeId` | [StudyModeModel](StudyMode/README.md) |
|  | `placement.campusId` | [OrganizationUnitModel](OrganizationUnit/README.md) |
|  | `placement.cohortId` | [CohortModel](Cohort/README.md) |
|  | `placement.curriculumVersionId` | [CurriculumVersionModel](CurriculumVersion/README.md) |
|  | `placement.academicPolicyVersionId` | [AcademicPolicyVersionModel](AcademicPolicyVersion/README.md) |
|  | `placement.pathwayVersionId` | [ProgramPathwayVersionModel](ProgramPathwayVersion/README.md) |
|  | `placement.enrollmentGroupId` | [StudentEnrollmentGroupModel](StudentEnrollmentGroup/README.md) |
|  | `identityVerification.verifiedBy` | [UserModel](User/README.md) |
|  | `steps[].completedBy` | [UserModel](User/README.md) |
|  | `formSubmissionId` | [FormSubmissionModel](FormSubmission/README.md) |
|  | `workflowDefinitionId` | [WorkflowDefinitionModel](WorkflowDefinition/README.md) |
|  | `workflowInstanceId` | [WorkflowInstanceModel](WorkflowInstance/README.md) |
|  | `result.studentId` | [StudentModel](Student/README.md) |
|  | `result.studentIdentifierId` | [StudentIdentifierModel](StudentIdentifier/README.md) |
|  | `result.enrollmentId` | [StudentProgramEnrollmentModel](StudentProgramEnrollment/README.md) |
|  | `result.placementId` | [StudentProgramPlacementModel](StudentProgramPlacement/README.md) |
|  | `result.tenantMembershipId` | [TenantMembershipModel](TenantMembership/README.md) |
|  | `finalization.finalizedBy` | [UserModel](User/README.md) |
|  | `previousRegistrationId` | [InitialStudentRegistrationModel](InitialStudentRegistration/README.md) |
| [CourseOfferingModel](CourseOffering/README.md) | `academicTermId` | [AcademicTermModel](AcademicTerm/README.md) |
|  | `courseId` | [CourseModel](Course/README.md) |
|  | `courseVersionId` | [CourseVersionModel](CourseVersion/README.md) |
|  | `offeringUnitId` | [OrganizationUnitModel](OrganizationUnit/README.md) |
|  | `campusId` | [OrganizationUnitModel](OrganizationUnit/README.md) |
|  | `studyModeId` | [StudyModeModel](StudyMode/README.md) |
|  | `classGroupIds[]` | [StudentClassGroupModel](StudentClassGroup/README.md) |
|  | `curriculumRequirements[].curriculumVersionId` | [CurriculumVersionModel](CurriculumVersion/README.md) |
| [TeachingAssignmentModel](TeachingAssignment/README.md) | `courseOfferingId` | [CourseOfferingModel](CourseOffering/README.md) |
|  | `userPositionId` | [UserPositionModel](UserPosition/README.md) |
|  | `userId` | [UserModel](User/README.md) |
|  | `classGroupIds[]` | [StudentClassGroupModel](StudentClassGroup/README.md) |
|  | `substituteForId` | [TeachingAssignmentModel](TeachingAssignment/README.md) |
|  | `assignedBy` | [UserModel](User/README.md) |
| [StudentAdvisingAssignmentModel](StudentAdvisingAssignment/README.md) | `userPositionId` | [UserPositionModel](UserPosition/README.md) |
|  | `advisorUserId` | [UserModel](User/README.md) |
|  | `enrollmentId` | [StudentProgramEnrollmentModel](StudentProgramEnrollment/README.md) |
|  | `classGroupId` | [StudentClassGroupModel](StudentClassGroup/README.md) |
|  | `cohortId` | [CohortModel](Cohort/README.md) |
|  | `programId` | [ProgramModel](Program/README.md) |
|  | `academicTermId` | [AcademicTermModel](AcademicTerm/README.md) |
|  | `substituteForId` | [StudentAdvisingAssignmentModel](StudentAdvisingAssignment/README.md) |
|  | `assignedBy` | [UserModel](User/README.md) |
| [StudentClassGroupModel](StudentClassGroup/README.md) | `academicTermId` | [AcademicTermModel](AcademicTerm/README.md) |
|  | `programId` | [ProgramModel](Program/README.md) |
|  | `curriculumVersionId` | [CurriculumVersionModel](CurriculumVersion/README.md) |
|  | `academicLevelId` | [AcademicLevelModel](AcademicLevel/README.md) |
|  | `studyModeId` | [StudyModeModel](StudyMode/README.md) |
|  | `campusId` | [OrganizationUnitModel](OrganizationUnit/README.md) |
|  | `organizationUnitId` | [OrganizationUnitModel](OrganizationUnit/README.md) |
|  | `cohortIds[]` | [CohortModel](Cohort/README.md) |
|  | `previousClassGroupId` | [StudentClassGroupModel](StudentClassGroup/README.md) |
| [StudentTermRegistrationModel](StudentTermRegistration/README.md) | `enrollmentId` | [StudentProgramEnrollmentModel](StudentProgramEnrollment/README.md) |
|  | `studentId` | [StudentModel](Student/README.md) |
|  | `academicTermId` | [AcademicTermModel](AcademicTerm/README.md) |
|  | `campaignId` | [RegistrationCampaignModel](RegistrationCampaign/README.md) |
|  | `registrationExceptionRequestId` | [RegistrationExceptionRequestModel](RegistrationExceptionRequest/README.md) |
|  | `placementId` | [StudentProgramPlacementModel](StudentProgramPlacement/README.md) |
|  | `curriculumVersionId` | [CurriculumVersionModel](CurriculumVersion/README.md) |
|  | `academicPolicyVersionId` | [AcademicPolicyVersionModel](AcademicPolicyVersion/README.md) |
|  | `classGroupId` | [StudentClassGroupModel](StudentClassGroup/README.md) |
|  | `creditLimit.exceptionWorkflowInstanceId` | [WorkflowInstanceModel](WorkflowInstance/README.md) |
|  | `formSubmissionId` | [FormSubmissionModel](FormSubmission/README.md) |
|  | `workflowDefinitionId` | [WorkflowDefinitionModel](WorkflowDefinition/README.md) |
|  | `workflowInstanceId` | [WorkflowInstanceModel](WorkflowInstance/README.md) |
|  | `currentSlipDocumentId` | [IssuedDocumentModel](IssuedDocument/README.md) |
|  | `finalization.finalizedBy` | [UserModel](User/README.md) |
|  | `previousRegistrationId` | [StudentTermRegistrationModel](StudentTermRegistration/README.md) |
|  | `financialCheck.financialPolicyVersionId` | [FinancialPolicyVersionModel](FinancialPolicyVersion/README.md) |
|  | `financialCheck.waivedBy` | [UserModel](User/README.md) |

### Course selection, timetable, e-learning and assessment

| Model | Field | Points to |
| --- | --- | --- |
| [CourseSelectionRequestModel](CourseSelectionRequest/README.md) | `termRegistrationId` | [StudentTermRegistrationModel](StudentTermRegistration/README.md) |
|  | `enrollmentId` | [StudentProgramEnrollmentModel](StudentProgramEnrollment/README.md) |
|  | `academicTermId` | [AcademicTermModel](AcademicTerm/README.md) |
|  | `previousRequestId` | [CourseSelectionRequestModel](CourseSelectionRequest/README.md) |
|  | `additions[].courseOfferingId` | [CourseOfferingModel](CourseOffering/README.md) |
|  | `additions[].studentCourseRegistrationId` | [StudentCourseRegistrationModel](StudentCourseRegistration/README.md) |
|  | `additions[].curriculumVersionId` | [CurriculumVersionModel](CurriculumVersion/README.md) |
|  | `removals[].courseOfferingId` | [CourseOfferingModel](CourseOffering/README.md) |
|  | `removals[].studentCourseRegistrationId` | [StudentCourseRegistrationModel](StudentCourseRegistration/README.md) |
|  | `removals[].curriculumVersionId` | [CurriculumVersionModel](CurriculumVersion/README.md) |
|  | `resultingLoad[].courseOfferingId` | [CourseOfferingModel](CourseOffering/README.md) |
|  | `resultingLoad[].studentCourseRegistrationId` | [StudentCourseRegistrationModel](StudentCourseRegistration/README.md) |
|  | `resultingLoad[].curriculumVersionId` | [CurriculumVersionModel](CurriculumVersion/README.md) |
|  | `advisingAssignmentId` | [StudentAdvisingAssignmentModel](StudentAdvisingAssignment/README.md) |
|  | `advisorPositionId` | [UserPositionModel](UserPosition/README.md) |
|  | `formSubmissionId` | [FormSubmissionModel](FormSubmission/README.md) |
|  | `workflowDefinitionId` | [WorkflowDefinitionModel](WorkflowDefinition/README.md) |
|  | `workflowInstanceId` | [WorkflowInstanceModel](WorkflowInstance/README.md) |
|  | `application.appliedBy` | [UserModel](User/README.md) |
| [StudentCourseRegistrationModel](StudentCourseRegistration/README.md) | `studentId` | [StudentModel](Student/README.md) |
|  | `courseOfferingId` | [CourseOfferingModel](CourseOffering/README.md) |
|  | `courseId` | [CourseModel](Course/README.md) |
|  | `courseVersionId` | [CourseVersionModel](CourseVersion/README.md) |
|  | `academicTermId` | [AcademicTermModel](AcademicTerm/README.md) |
|  | `classGroupId` | [StudentClassGroupModel](StudentClassGroup/README.md) |
|  | `creditApplications[].enrollmentId` | [StudentProgramEnrollmentModel](StudentProgramEnrollment/README.md) |
|  | `creditApplications[].termRegistrationId` | [StudentTermRegistrationModel](StudentTermRegistration/README.md) |
|  | `creditApplications[].curriculumVersionId` | [CurriculumVersionModel](CurriculumVersion/README.md) |
|  | `sourceRequestId` | [CourseSelectionRequestModel](CourseSelectionRequest/README.md) |
|  | `droppedByRequestId` | [CourseSelectionRequestModel](CourseSelectionRequest/README.md) |
| [LearningSpaceModel](LearningSpace/README.md) | `campusId` | [OrganizationUnitModel](OrganizationUnit/README.md) |
|  | `organizationUnitId` | [OrganizationUnitModel](OrganizationUnit/README.md) |
| [TimetableEntryModel](TimetableEntry/README.md) | `academicTermId` | [AcademicTermModel](AcademicTerm/README.md) |
|  | `courseOfferingId` | [CourseOfferingModel](CourseOffering/README.md) |
|  | `classGroupIds[]` | [StudentClassGroupModel](StudentClassGroup/README.md) |
|  | `teachingAssignmentIds[]` | [TeachingAssignmentModel](TeachingAssignment/README.md) |
|  | `learningSpaceId` | [LearningSpaceModel](LearningSpace/README.md) |
|  | `previousEntryId` | [TimetableEntryModel](TimetableEntry/README.md) |
| [ClassSessionModel](ClassSession/README.md) | `courseOfferingId` | [CourseOfferingModel](CourseOffering/README.md) |
|  | `academicTermId` | [AcademicTermModel](AcademicTerm/README.md) |
|  | `timetableEntryId` | [TimetableEntryModel](TimetableEntry/README.md) |
|  | `classGroupIds[]` | [StudentClassGroupModel](StudentClassGroup/README.md) |
|  | `learningSpaceId` | [LearningSpaceModel](LearningSpace/README.md) |
|  | `teachingAssignmentId` | [TeachingAssignmentModel](TeachingAssignment/README.md) |
|  | `courseTeachingPlanId` | [CourseTeachingPlanModel](CourseTeachingPlan/README.md) |
|  | `rescheduledToId` | [ClassSessionModel](ClassSession/README.md) |
|  | `attendance.takenBy` | [UserModel](User/README.md) |
| [AttendanceRecordModel](AttendanceRecord/README.md) | `classSessionId` | [ClassSessionModel](ClassSession/README.md) |
|  | `studentCourseRegistrationId` | [StudentCourseRegistrationModel](StudentCourseRegistration/README.md) |
|  | `studentId` | [StudentModel](Student/README.md) |
|  | `courseOfferingId` | [CourseOfferingModel](CourseOffering/README.md) |
|  | `excuse.approvedBy` | [UserModel](User/README.md) |
|  | `recordedBy` | [UserModel](User/README.md) |
|  | `corrections[].changedBy` | [UserModel](User/README.md) |
| [ELearningCourseModel](ELearningCourse/README.md) | `courseOfferingId` | [CourseOfferingModel](CourseOffering/README.md) |
|  | `courseId` | [CourseModel](Course/README.md) |
|  | `courseVersionId` | [CourseVersionModel](CourseVersion/README.md) |
|  | `academicTermId` | [AcademicTermModel](AcademicTerm/README.md) |
|  | `copiedFromId` | [ELearningCourseModel](ELearningCourse/README.md) |
| [CourseTeachingPlanModel](CourseTeachingPlan/README.md) | `eLearningCourseId` | [ELearningCourseModel](ELearningCourse/README.md) |
|  | `courseOfferingId` | [CourseOfferingModel](CourseOffering/README.md) |
|  | `previousVersionId` | [CourseTeachingPlanModel](CourseTeachingPlan/README.md) |
|  | `units[].activities[].schedule[].classSessionId` | [ClassSessionModel](ClassSession/README.md) |
|  | `publishedBy` | [UserModel](User/README.md) |
|  | `approvalWorkflowInstanceId` | [WorkflowInstanceModel](WorkflowInstance/README.md) |
| [CourseLearningMaterialModel](CourseLearningMaterial/README.md) | `eLearningCourseId` | [ELearningCourseModel](ELearningCourse/README.md) |
|  | `courseOfferingId` | [CourseOfferingModel](CourseOffering/README.md) |
|  | `courseTeachingPlanId` | [CourseTeachingPlanModel](CourseTeachingPlan/README.md) |
|  | `audience.classGroupIds[]` | [StudentClassGroupModel](StudentClassGroup/README.md) |
|  | `familyId` | [CourseLearningMaterialModel](CourseLearningMaterial/README.md) |
|  | `previousVersionId` | [CourseLearningMaterialModel](CourseLearningMaterial/README.md) |
|  | `publishedBy` | [UserModel](User/README.md) |
|  | `teachingAssignmentId` | [TeachingAssignmentModel](TeachingAssignment/README.md) |
|  | `copiedFromId` | [CourseLearningMaterialModel](CourseLearningMaterial/README.md) |
| [QuestionBankModel](QuestionBank/README.md) | `ownerUnitId` | [OrganizationUnitModel](OrganizationUnit/README.md) |
|  | `courseIds[]` | [CourseModel](Course/README.md) |
|  | `access[].userPositionId` | [UserPositionModel](UserPosition/README.md) |
| [QuestionModel](Question/README.md) | `bankId` | [QuestionBankModel](QuestionBank/README.md) |
|  | `familyId` | [QuestionModel](Question/README.md) |
|  | `previousVersionId` | [QuestionModel](Question/README.md) |
|  | `courseIds[]` | [CourseModel](Course/README.md) |
|  | `learningOutcomes[].courseVersionId` | [CourseVersionModel](CourseVersion/README.md) |
| [AssessmentSchemeVersionModel](AssessmentSchemeVersion/README.md) | `courseOfferingId` | [CourseOfferingModel](CourseOffering/README.md) |
|  | `previousVersionId` | [AssessmentSchemeVersionModel](AssessmentSchemeVersion/README.md) |
|  | `gradingScaleVersionId` | [GradingScaleVersionModel](GradingScaleVersion/README.md) |
|  | `workflowDefinitionId` | [WorkflowDefinitionModel](WorkflowDefinition/README.md) |
|  | `workflowInstanceId` | [WorkflowInstanceModel](WorkflowInstance/README.md) |
| [AssessmentModel](Assessment/README.md) | `eLearningCourseId` | [ELearningCourseModel](ELearningCourse/README.md) |
|  | `courseOfferingId` | [CourseOfferingModel](CourseOffering/README.md) |
|  | `assessmentSchemeVersionId` | [AssessmentSchemeVersionModel](AssessmentSchemeVersion/README.md) |
|  | `courseTeachingPlanId` | [CourseTeachingPlanModel](CourseTeachingPlan/README.md) |
|  | `currentVersionId` | [AssessmentVersionModel](AssessmentVersion/README.md) |
|  | `teachingAssignmentId` | [TeachingAssignmentModel](TeachingAssignment/README.md) |
| [AssessmentVersionModel](AssessmentVersion/README.md) | `assessmentId` | [AssessmentModel](Assessment/README.md) |
|  | `previousVersionId` | [AssessmentVersionModel](AssessmentVersion/README.md) |
|  | `sections[].items[].questionId` | [QuestionModel](Question/README.md) |
|  | `sections[].items[].pool.bankId` | [QuestionBankModel](QuestionBank/README.md) |
|  | `sections[].items[].pool.questionIds[]` | [QuestionModel](Question/README.md) |
|  | `audience.classGroupIds[]` | [StudentClassGroupModel](StudentClassGroup/README.md) |
|  | `workflowDefinitionId` | [WorkflowDefinitionModel](WorkflowDefinition/README.md) |
|  | `workflowInstanceId` | [WorkflowInstanceModel](WorkflowInstance/README.md) |
|  | `publishedBy` | [UserModel](User/README.md) |
| [StudentAssessmentAssignmentModel](StudentAssessmentAssignment/README.md) | `assessmentId` | [AssessmentModel](Assessment/README.md) |
|  | `assessmentVersionId` | [AssessmentVersionModel](AssessmentVersion/README.md) |
|  | `studentId` | [StudentModel](Student/README.md) |
|  | `studentCourseRegistrationId` | [StudentCourseRegistrationModel](StudentCourseRegistration/README.md) |
|  | `courseOfferingId` | [CourseOfferingModel](CourseOffering/README.md) |
|  | `classGroupId` | [StudentClassGroupModel](StudentClassGroup/README.md) |
|  | `overrides.approvedBy` | [UserModel](User/README.md) |
|  | `assignedBy` | [UserModel](User/README.md) |
| [AssessmentAttemptModel](AssessmentAttempt/README.md) | `assignmentId` | [StudentAssessmentAssignmentModel](StudentAssessmentAssignment/README.md) |
|  | `assessmentId` | [AssessmentModel](Assessment/README.md) |
|  | `assessmentVersionId` | [AssessmentVersionModel](AssessmentVersion/README.md) |
|  | `studentId` | [StudentModel](Student/README.md) |
|  | `studentCourseRegistrationId` | [StudentCourseRegistrationModel](StudentCourseRegistration/README.md) |
|  | `items[].questionId` | [QuestionModel](Question/README.md) |
|  | `voidedBy` | [UserModel](User/README.md) |
| [StudentAssessmentResponseModel](StudentAssessmentResponse/README.md) | `attemptId` | [AssessmentAttemptModel](AssessmentAttempt/README.md) |
|  | `questionId` | [QuestionModel](Question/README.md) |
|  | `studentId` | [StudentModel](Student/README.md) |
| [AssessmentGradingRecordModel](AssessmentGradingRecord/README.md) | `responseId` | [StudentAssessmentResponseModel](StudentAssessmentResponse/README.md) |
|  | `attemptId` | [AssessmentAttemptModel](AssessmentAttempt/README.md) |
|  | `gradedBy` | [UserModel](User/README.md) |
|  | `enteredBy` | [UserModel](User/README.md) |
|  | `teachingAssignmentId` | [TeachingAssignmentModel](TeachingAssignment/README.md) |
| [AssessmentResultModel](AssessmentResult/README.md) | `attemptId` | [AssessmentAttemptModel](AssessmentAttempt/README.md) |
|  | `assignmentId` | [StudentAssessmentAssignmentModel](StudentAssessmentAssignment/README.md) |
|  | `assessmentId` | [AssessmentModel](Assessment/README.md) |
|  | `assessmentVersionId` | [AssessmentVersionModel](AssessmentVersion/README.md) |
|  | `studentId` | [StudentModel](Student/README.md) |
|  | `studentCourseRegistrationId` | [StudentCourseRegistrationModel](StudentCourseRegistration/README.md) |
|  | `finalizedBy` | [UserModel](User/README.md) |

### Grades, graduation, documents, fees, housing and services

| Model | Field | Points to |
| --- | --- | --- |
| [CourseResultModel](CourseResult/README.md) | `studentCourseRegistrationId` | [StudentCourseRegistrationModel](StudentCourseRegistration/README.md) |
|  | `studentId` | [StudentModel](Student/README.md) |
|  | `courseOfferingId` | [CourseOfferingModel](CourseOffering/README.md) |
|  | `courseVersionId` | [CourseVersionModel](CourseVersion/README.md) |
|  | `academicTermId` | [AcademicTermModel](AcademicTerm/README.md) |
|  | `assessmentSchemeVersionId` | [AssessmentSchemeVersionModel](AssessmentSchemeVersion/README.md) |
|  | `academicPolicyVersionId` | [AcademicPolicyVersionModel](AcademicPolicyVersion/README.md) |
|  | `gradingScaleVersionId` | [GradingScaleVersionModel](GradingScaleVersion/README.md) |
|  | `componentScores[].contributingResultIds[]` | [AssessmentResultModel](AssessmentResult/README.md) |
|  | `creditApplications[].enrollmentId` | [StudentProgramEnrollmentModel](StudentProgramEnrollment/README.md) |
|  | `creditApplications[].curriculumVersionId` | [CurriculumVersionModel](CurriculumVersion/README.md) |
|  | `previousResultId` | [CourseResultModel](CourseResult/README.md) |
|  | `approvedBy` | [UserModel](User/README.md) |
|  | `gradeChangeRequestId` | [GradeChangeRequestModel](GradeChangeRequest/README.md) |
| [GradeReportSubmissionModel](GradeReportSubmission/README.md) | `courseOfferingId` | [CourseOfferingModel](CourseOffering/README.md) |
|  | `academicTermId` | [AcademicTermModel](AcademicTerm/README.md) |
|  | `offeringUnitId` | [OrganizationUnitModel](OrganizationUnit/README.md) |
|  | `teachingAssignmentId` | [TeachingAssignmentModel](TeachingAssignment/README.md) |
|  | `previousSubmissionId` | [GradeReportSubmissionModel](GradeReportSubmission/README.md) |
|  | `entries[].courseResultId` | [CourseResultModel](CourseResult/README.md) |
|  | `entries[].studentCourseRegistrationId` | [StudentCourseRegistrationModel](StudentCourseRegistration/README.md) |
|  | `entries[].studentId` | [StudentModel](Student/README.md) |
|  | `submittedBy` | [UserModel](User/README.md) |
|  | `workflowDefinitionId` | [WorkflowDefinitionModel](WorkflowDefinition/README.md) |
|  | `workflowInstanceId` | [WorkflowInstanceModel](WorkflowInstance/README.md) |
|  | `application.appliedBy` | [UserModel](User/README.md) |
| [GradeChangeRequestModel](GradeChangeRequest/README.md) | `courseResultId` | [CourseResultModel](CourseResult/README.md) |
|  | `studentCourseRegistrationId` | [StudentCourseRegistrationModel](StudentCourseRegistration/README.md) |
|  | `studentId` | [StudentModel](Student/README.md) |
|  | `courseOfferingId` | [CourseOfferingModel](CourseOffering/README.md) |
|  | `academicTermId` | [AcademicTermModel](AcademicTerm/README.md) |
|  | `requestedBy` | [UserModel](User/README.md) |
|  | `disputedAssessmentResultIds[]` | [AssessmentResultModel](AssessmentResult/README.md) |
|  | `previousRequestId` | [GradeChangeRequestModel](GradeChangeRequest/README.md) |
|  | `workflowDefinitionId` | [WorkflowDefinitionModel](WorkflowDefinition/README.md) |
|  | `workflowInstanceId` | [WorkflowInstanceModel](WorkflowInstance/README.md) |
|  | `decision.decidedBy` | [UserModel](User/README.md) |
|  | `application.resultingCourseResultId` | [CourseResultModel](CourseResult/README.md) |
|  | `application.affectedDocumentIds[]` | [IssuedDocumentModel](IssuedDocument/README.md) |
|  | `application.appliedBy` | [UserModel](User/README.md) |
| [StudentAcademicStandingModel](StudentAcademicStanding/README.md) | `studentId` | [StudentModel](Student/README.md) |
|  | `enrollmentId` | [StudentProgramEnrollmentModel](StudentProgramEnrollment/README.md) |
|  | `academicTermId` | [AcademicTermModel](AcademicTerm/README.md) |
|  | `termRegistrationId` | [StudentTermRegistrationModel](StudentTermRegistration/README.md) |
|  | `placementId` | [StudentProgramPlacementModel](StudentProgramPlacement/README.md) |
|  | `academicPolicyVersionId` | [AcademicPolicyVersionModel](AcademicPolicyVersion/README.md) |
|  | `curriculumVersionId` | [CurriculumVersionModel](CurriculumVersion/README.md) |
|  | `courseResultIds[]` | [CourseResultModel](CourseResult/README.md) |
|  | `creditRecognitionIds[]` | [AcademicCreditRecognitionModel](AcademicCreditRecognition/README.md) |
|  | `decision.decidedBy` | [UserModel](User/README.md) |
|  | `workflowDefinitionId` | [WorkflowDefinitionModel](WorkflowDefinition/README.md) |
|  | `workflowInstanceId` | [WorkflowInstanceModel](WorkflowInstance/README.md) |
|  | `previousStandingId` | [StudentAcademicStandingModel](StudentAcademicStanding/README.md) |
| [DisciplinaryCaseModel](DisciplinaryCase/README.md) | `studentId` | [StudentModel](Student/README.md) |
|  | `previousCaseId` | [DisciplinaryCaseModel](DisciplinaryCase/README.md) |
|  | `reportedBy` | [UserModel](User/README.md) |
|  | `handlingUnitId` | [OrganizationUnitModel](OrganizationUnit/README.md) |
|  | `workflowDefinitionId` | [WorkflowDefinitionModel](WorkflowDefinition/README.md) |
|  | `workflowInstanceId` | [WorkflowInstanceModel](WorkflowInstance/README.md) |
|  | `decision.termId` | [AcademicTermModel](AcademicTerm/README.md) |
|  | `decision.communityService.supervisingUnitId` | [OrganizationUnitModel](OrganizationUnit/README.md) |
|  | `decision.decidedBy` | [UserModel](User/README.md) |
|  | `appeal.decidedBy` | [UserModel](User/README.md) |
|  | `appeal.previousDecision.termId` | [AcademicTermModel](AcademicTerm/README.md) |
|  | `appeal.previousDecision.communityService.supervisingUnitId` | [OrganizationUnitModel](OrganizationUnit/README.md) |
|  | `appeal.previousDecision.decidedBy` | [UserModel](User/README.md) |
|  | `communityServiceProgress.confirmedBy` | [UserModel](User/README.md) |
| [ReadmissionRequestModel](ReadmissionRequest/README.md) | `studentId` | [StudentModel](Student/README.md) |
|  | `enrollmentId` | [StudentProgramEnrollmentModel](StudentProgramEnrollment/README.md) |
|  | `standingId` | [StudentAcademicStandingModel](StudentAcademicStanding/README.md) |
|  | `disciplinaryCaseId` | [DisciplinaryCaseModel](DisciplinaryCase/README.md) |
|  | `returnTermId` | [AcademicTermModel](AcademicTerm/README.md) |
|  | `coursesToRepeat[].courseId` | [CourseModel](Course/README.md) |
|  | `coursesToRepeat[].courseResultId` | [CourseResultModel](CourseResult/README.md) |
|  | `workflowDefinitionId` | [WorkflowDefinitionModel](WorkflowDefinition/README.md) |
|  | `workflowInstanceId` | [WorkflowInstanceModel](WorkflowInstance/README.md) |
|  | `decision.decidedBy` | [UserModel](User/README.md) |
|  | `requestedBy` | [UserModel](User/README.md) |
| [AcademicCreditRecognitionModel](AcademicCreditRecognition/README.md) | `studentId` | [StudentModel](Student/README.md) |
|  | `enrollmentId` | [StudentProgramEnrollmentModel](StudentProgramEnrollment/README.md) |
|  | `curriculumVersionId` | [CurriculumVersionModel](CurriculumVersion/README.md) |
|  | `sourceEnrollmentId` | [StudentProgramEnrollmentModel](StudentProgramEnrollment/README.md) |
|  | `lines[].sourceCourses[].courseResultId` | [CourseResultModel](CourseResult/README.md) |
|  | `formSubmissionId` | [FormSubmissionModel](FormSubmission/README.md) |
|  | `workflowDefinitionId` | [WorkflowDefinitionModel](WorkflowDefinition/README.md) |
|  | `workflowInstanceId` | [WorkflowInstanceModel](WorkflowInstance/README.md) |
|  | `effectiveTermId` | [AcademicTermModel](AcademicTerm/README.md) |
|  | `previousRecognitionId` | [AcademicCreditRecognitionModel](AcademicCreditRecognition/README.md) |
|  | `approvedBy` | [UserModel](User/README.md) |
|  | `revokedBy` | [UserModel](User/README.md) |
| [GraduationApplicationModel](GraduationApplication/README.md) | `studentId` | [StudentModel](Student/README.md) |
|  | `enrollmentId` | [StudentProgramEnrollmentModel](StudentProgramEnrollment/README.md) |
|  | `placementId` | [StudentProgramPlacementModel](StudentProgramPlacement/README.md) |
|  | `awardProgramId` | [ProgramModel](Program/README.md) |
|  | `academicLevelId` | [AcademicLevelModel](AcademicLevel/README.md) |
|  | `curriculumVersionId` | [CurriculumVersionModel](CurriculumVersion/README.md) |
|  | `academicPolicyVersionId` | [AcademicPolicyVersionModel](AcademicPolicyVersion/README.md) |
|  | `graduationTermId` | [AcademicTermModel](AcademicTerm/README.md) |
|  | `audit.requirements[].courseResultId` | [CourseResultModel](CourseResult/README.md) |
|  | `audit.requirements[].creditRecognitionId` | [AcademicCreditRecognitionModel](AcademicCreditRecognition/README.md) |
|  | `clearances[].organizationUnitId` | [OrganizationUnitModel](OrganizationUnit/README.md) |
|  | `clearances[].holdId` | [StudentHoldModel](StudentHold/README.md) |
|  | `clearances[].clearedBy` | [UserModel](User/README.md) |
|  | `workflowDefinitionId` | [WorkflowDefinitionModel](WorkflowDefinition/README.md) |
|  | `workflowInstanceId` | [WorkflowInstanceModel](WorkflowInstance/README.md) |
|  | `decision.decidedBy` | [UserModel](User/README.md) |
|  | `conferral.conferredBy` | [UserModel](User/README.md) |
|  | `conferral.certificateDocumentId` | [IssuedDocumentModel](IssuedDocument/README.md) |
|  | `previousApplicationId` | [GraduationApplicationModel](GraduationApplication/README.md) |
|  | `conferral.temporaryCertificateDocumentId` | [IssuedDocumentModel](IssuedDocument/README.md) |
| [StudentHoldModel](StudentHold/README.md) | `studentId` | [StudentModel](Student/README.md) |
|  | `enrollmentId` | [StudentProgramEnrollmentModel](StudentProgramEnrollment/README.md) |
|  | `source.subjectId` | [StudentInvoiceModel](StudentInvoice/README.md) or [StudentAcademicStandingModel](StudentAcademicStanding/README.md) or [DisciplinaryCaseModel](DisciplinaryCase/README.md) or [HousingAllocationModel](HousingAllocation/README.md) |
|  | `responsibleUnitId` | [OrganizationUnitModel](OrganizationUnit/README.md) |
|  | `placedBy` | [UserModel](User/README.md) |
|  | `waivers[].grantedBy` | [UserModel](User/README.md) |
|  | `release.releasedBy` | [UserModel](User/README.md) |
| [IssuedDocumentModel](IssuedDocument/README.md) | `letterHeaderFooterVersionId` | [LetterHeaderFooterVersionModel](LetterHeaderFooterVersion/README.md) |
|  | `personId` | [PersonModel](Person/README.md) |
|  | `studentId` | [StudentModel](Student/README.md) |
|  | `programEnrollmentId` | [StudentProgramEnrollmentModel](StudentProgramEnrollment/README.md) |
|  | `requestedBy` | [UserModel](User/README.md) |
|  | `issuedBy` | [UserModel](User/README.md) |
|  | `replacesId` | [IssuedDocumentModel](IssuedDocument/README.md) |
|  | `termRegistrationId` | [StudentTermRegistrationModel](StudentTermRegistration/README.md) |
|  | `academicTermId` | [AcademicTermModel](AcademicTerm/README.md) |
|  | `registrationSlip.courses[].studentCourseRegistrationId` | [StudentCourseRegistrationModel](StudentCourseRegistration/README.md) |
|  | `transcriptFormatVersionId` | [TranscriptFormatVersionModel](TranscriptFormatVersion/README.md) |
|  | `issuanceRequestId` | [DocumentIssuanceRequestModel](DocumentIssuanceRequest/README.md) |
|  | `currentRenderId` | [IssuedDocumentRenderModel](IssuedDocumentRender/README.md) |
|  | `transcript.academicPolicyVersionId` | [AcademicPolicyVersionModel](AcademicPolicyVersion/README.md) |
|  | `transcript.gradingScaleVersionIds[]` | [GradingScaleVersionModel](GradingScaleVersion/README.md) |
|  | `transcript.terms[].academicTermId` | [AcademicTermModel](AcademicTerm/README.md) |
|  | `transcript.terms[].academicStandingId` | [StudentAcademicStandingModel](StudentAcademicStanding/README.md) |
|  | `transcript.terms[].courses[].courseResultId` | [CourseResultModel](CourseResult/README.md) |
|  | `transcript.terms[].courses[].gradingScaleVersionId` | [GradingScaleVersionModel](GradingScaleVersion/README.md) |
|  | `transcript.recognizedCredits[].creditRecognitionId` | [AcademicCreditRecognitionModel](AcademicCreditRecognition/README.md) |
|  | `transcript.graduationApplicationId` | [GraduationApplicationModel](GraduationApplication/README.md) |
|  | `signatories[].personId` | [PersonModel](Person/README.md) |
|  | `stamps[].stampId` | [StampModel](Stamp/README.md) |
|  | `certificate.graduationApplicationId` | [GraduationApplicationModel](GraduationApplication/README.md) |
| [TranscriptFormatVersionModel](TranscriptFormatVersion/README.md) | `organizationUnitId` | [OrganizationUnitModel](OrganizationUnit/README.md) |
|  | `programIds[]` | [ProgramModel](Program/README.md) |
|  | `academicLevelIds[]` | [AcademicLevelModel](AcademicLevel/README.md) |
|  | `cohortIds[]` | [CohortModel](Cohort/README.md) |
|  | `previousVersionId` | [TranscriptFormatVersionModel](TranscriptFormatVersion/README.md) |
| [DocumentIssuanceRequestModel](DocumentIssuanceRequest/README.md) | `studentId` | [StudentModel](Student/README.md) |
|  | `enrollmentId` | [StudentProgramEnrollmentModel](StudentProgramEnrollment/README.md) |
|  | `academicTermId` | [AcademicTermModel](AcademicTerm/README.md) |
|  | `graduationApplicationId` | [GraduationApplicationModel](GraduationApplication/README.md) |
|  | `requestedBy` | [UserModel](User/README.md) |
|  | `delivery.deliveredBy` | [UserModel](User/README.md) |
|  | `eligibility.blockingHoldIds[]` | [StudentHoldModel](StudentHold/README.md) |
|  | `invoiceId` | [StudentInvoiceModel](StudentInvoice/README.md) |
|  | `workflowDefinitionId` | [WorkflowDefinitionModel](WorkflowDefinition/README.md) |
|  | `workflowInstanceId` | [WorkflowInstanceModel](WorkflowInstance/README.md) |
|  | `issuance.issuedDocumentId` | [IssuedDocumentModel](IssuedDocument/README.md) |
|  | `cancelledBy` | [UserModel](User/README.md) |
| [IssuedDocumentRenderModel](IssuedDocumentRender/README.md) | `issuedDocumentId` | [IssuedDocumentModel](IssuedDocument/README.md) |
|  | `issuanceRequestId` | [DocumentIssuanceRequestModel](DocumentIssuanceRequest/README.md) |
|  | `letterHeaderFooterVersionId` | [LetterHeaderFooterVersionModel](LetterHeaderFooterVersion/README.md) |
|  | `transcriptFormatVersionId` | [TranscriptFormatVersionModel](TranscriptFormatVersion/README.md) |
|  | `renderedBy` | [UserModel](User/README.md) |
| [FeeScheduleVersionModel](FeeScheduleVersion/README.md) | `organizationUnitId` | [OrganizationUnitModel](OrganizationUnit/README.md) |
|  | `academicYearId` | [AcademicYearModel](AcademicYear/README.md) |
|  | `programIds[]` | [ProgramModel](Program/README.md) |
|  | `academicLevelIds[]` | [AcademicLevelModel](AcademicLevel/README.md) |
|  | `studyModeIds[]` | [StudyModeModel](StudyMode/README.md) |
|  | `cohortIds[]` | [CohortModel](Cohort/README.md) |
|  | `campusIds[]` | [OrganizationUnitModel](OrganizationUnit/README.md) |
|  | `approvalWorkflowDefinitionId` | [WorkflowDefinitionModel](WorkflowDefinition/README.md) |
|  | `approvalWorkflowInstanceId` | [WorkflowInstanceModel](WorkflowInstance/README.md) |
|  | `previousVersionId` | [FeeScheduleVersionModel](FeeScheduleVersion/README.md) |
| [StudentInvoiceModel](StudentInvoice/README.md) | `personId` | [PersonModel](Person/README.md) |
|  | `studentId` | [StudentModel](Student/README.md) |
|  | `enrollmentId` | [StudentProgramEnrollmentModel](StudentProgramEnrollment/README.md) |
|  | `academicTermId` | [AcademicTermModel](AcademicTerm/README.md) |
|  | `feeScheduleVersionId` | [FeeScheduleVersionModel](FeeScheduleVersion/README.md) |
|  | `source.subjectId` | [AdmissionApplicationModel](AdmissionApplication/README.md) or [InitialStudentRegistrationModel](InitialStudentRegistration/README.md) or [StudentTermRegistrationModel](StudentTermRegistration/README.md) or [DocumentIssuanceRequestModel](DocumentIssuanceRequest/README.md) or [GraduationApplicationModel](GraduationApplication/README.md) or [HousingAllocationModel](HousingAllocation/README.md) or [StudentServiceRequestModel](StudentServiceRequest/README.md) or [StudentServiceCostModel](StudentServiceCost/README.md) or [StudentInvoiceModel](StudentInvoice/README.md) |
|  | `lines[].studentCourseRegistrationId` | [StudentCourseRegistrationModel](StudentCourseRegistration/README.md) |
|  | `discounts[].approvedBy` | [UserModel](User/README.md) |
|  | `discounts[].workflowInstanceId` | [WorkflowInstanceModel](WorkflowInstance/README.md) |
|  | `issuedBy` | [UserModel](User/README.md) |
|  | `voidedBy` | [UserModel](User/README.md) |
|  | `replacesInvoiceId` | [StudentInvoiceModel](StudentInvoice/README.md) |
|  | `financialPolicyVersionId` | [FinancialPolicyVersionModel](FinancialPolicyVersion/README.md) |
|  | `sponsorId` | [SponsorModel](Sponsor/README.md) |
|  | `splitFromInvoiceId` | [StudentInvoiceModel](StudentInvoice/README.md) |
|  | `discounts[].sponsorshipId` | [StudentSponsorshipModel](StudentSponsorship/README.md) |
| [PaymentModel](Payment/README.md) | `personId` | [PersonModel](Person/README.md) |
|  | `studentId` | [StudentModel](Student/README.md) |
|  | `allocations[].invoiceId` | [StudentInvoiceModel](StudentInvoice/README.md) |
|  | `allocations[].allocatedBy` | [UserModel](User/README.md) |
|  | `verification.verifiedBy` | [UserModel](User/README.md) |
|  | `refundOfPaymentId` | [PaymentModel](Payment/README.md) |
|  | `workflowInstanceId` | [WorkflowInstanceModel](WorkflowInstance/README.md) |
|  | `receiptDocumentId` | [IssuedDocumentModel](IssuedDocument/README.md) |
|  | `reversedBy` | [UserModel](User/README.md) |
|  | `costSharingAccountId` | [StudentCostSharingAccountModel](StudentCostSharingAccount/README.md) |
|  | `sponsorId` | [SponsorModel](Sponsor/README.md) |
|  | `allocations[].costSharingAccountId` | [StudentCostSharingAccountModel](StudentCostSharingAccount/README.md) |
| [StudentAccountTransactionModel](StudentAccountTransaction/README.md) | `studentId` | [StudentModel](Student/README.md) |
|  | `enrollmentId` | [StudentProgramEnrollmentModel](StudentProgramEnrollment/README.md) |
|  | `academicTermId` | [AcademicTermModel](AcademicTerm/README.md) |
|  | `invoiceId` | [StudentInvoiceModel](StudentInvoice/README.md) |
|  | `paymentId` | [PaymentModel](Payment/README.md) |
|  | `reversesTransactionId` | [StudentAccountTransactionModel](StudentAccountTransaction/README.md) |
|  | `workflowInstanceId` | [WorkflowInstanceModel](WorkflowInstance/README.md) |
|  | `postedBy` | [UserModel](User/README.md) |
|  | `costSharingAccountId` | [StudentCostSharingAccountModel](StudentCostSharingAccount/README.md) |
|  | `serviceCostId` | [StudentServiceCostModel](StudentServiceCost/README.md) |
|  | `sponsorId` | [SponsorModel](Sponsor/README.md) |
| [FinancialPolicyVersionModel](FinancialPolicyVersion/README.md) | `academicYearIds[]` | [AcademicYearModel](AcademicYear/README.md) |
|  | `programIds[]` | [ProgramModel](Program/README.md) |
|  | `academicLevelIds[]` | [AcademicLevelModel](AcademicLevel/README.md) |
|  | `studyModeIds[]` | [StudyModeModel](StudyMode/README.md) |
|  | `cohortIds[]` | [CohortModel](Cohort/README.md) |
|  | `campusIds[]` | [OrganizationUnitModel](OrganizationUnit/README.md) |
|  | `previousVersionId` | [FinancialPolicyVersionModel](FinancialPolicyVersion/README.md) |
|  | `publishedBy` | [UserModel](User/README.md) |
| [FinancialPolicyChangeRequestModel](FinancialPolicyChangeRequest/README.md) | `studentId` | [StudentModel](Student/README.md) |
|  | `enrollmentId` | [StudentProgramEnrollmentModel](StudentProgramEnrollment/README.md) |
|  | `academicTermId` | [AcademicTermModel](AcademicTerm/README.md) |
|  | `requestedBy` | [UserModel](User/README.md) |
|  | `decidedBy` | [UserModel](User/README.md) |
| [StudentCostSharingAccountModel](StudentCostSharingAccount/README.md) | `studentId` | [StudentModel](Student/README.md) |
|  | `enrollmentId` | [StudentProgramEnrollmentModel](StudentProgramEnrollment/README.md) |
|  | `financialPolicyVersionId` | [FinancialPolicyVersionModel](FinancialPolicyVersion/README.md) |
|  | `agreement.decidedBy` | [UserModel](User/README.md) |
| [StudentServiceChoiceModel](StudentServiceChoice/README.md) | `studentId` | [StudentModel](Student/README.md) |
|  | `enrollmentId` | [StudentProgramEnrollmentModel](StudentProgramEnrollment/README.md) |
|  | `decidedBy` | [UserModel](User/README.md) |
| [StudentServiceCostModel](StudentServiceCost/README.md) | `studentId` | [StudentModel](Student/README.md) |
|  | `enrollmentId` | [StudentProgramEnrollmentModel](StudentProgramEnrollment/README.md) |
|  | `academicTermId` | [AcademicTermModel](AcademicTerm/README.md) |
|  | `financialPolicyVersionId` | [FinancialPolicyVersionModel](FinancialPolicyVersion/README.md) |
|  | `feeScheduleVersionId` | [FeeScheduleVersionModel](FeeScheduleVersion/README.md) |
|  | `costSharingAccountId` | [StudentCostSharingAccountModel](StudentCostSharingAccount/README.md) |
|  | `invoiceId` | [StudentInvoiceModel](StudentInvoice/README.md) |
|  | `source.subjectId` | [StudentTermRegistrationModel](StudentTermRegistration/README.md) or [HousingAllocationModel](HousingAllocation/README.md) or [StudentServiceChoiceModel](StudentServiceChoice/README.md) |
|  | `postedBy` | [UserModel](User/README.md) |
|  | `reversedBy` | [UserModel](User/README.md) |
| [StudentAllowancePaymentModel](StudentAllowancePayment/README.md) | `studentId` | [StudentModel](Student/README.md) |
|  | `enrollmentId` | [StudentProgramEnrollmentModel](StudentProgramEnrollment/README.md) |
|  | `serviceChoiceId` | [StudentServiceChoiceModel](StudentServiceChoice/README.md) |
|  | `serviceCostId` | [StudentServiceCostModel](StudentServiceCost/README.md) |
|  | `approvedBy` | [UserModel](User/README.md) |
| [CertificateDecisionModel](CertificateDecision/README.md) | `studentId` | [StudentModel](Student/README.md) |
|  | `enrollmentId` | [StudentProgramEnrollmentModel](StudentProgramEnrollment/README.md) |
|  | `graduationApplicationId` | [GraduationApplicationModel](GraduationApplication/README.md) |
|  | `financialPolicyVersionId` | [FinancialPolicyVersionModel](FinancialPolicyVersion/README.md) |
|  | `issuedDocumentId` | [IssuedDocumentModel](IssuedDocument/README.md) |
|  | `decidedBy` | [UserModel](User/README.md) |
| [StudentSponsorshipModel](StudentSponsorship/README.md) | `sponsorId` | [SponsorModel](Sponsor/README.md) |
|  | `studentId` | [StudentModel](Student/README.md) |
|  | `enrollmentId` | [StudentProgramEnrollmentModel](StudentProgramEnrollment/README.md) |
|  | `academicTermIds[]` | [AcademicTermModel](AcademicTerm/README.md) |
|  | `academicYearIds[]` | [AcademicYearModel](AcademicYear/README.md) |
|  | `decidedBy` | [UserModel](User/README.md) |
|  | `endedBy` | [UserModel](User/README.md) |
| [HousingRoomModel](HousingRoom/README.md) | `campusId` | [OrganizationUnitModel](OrganizationUnit/README.md) |
|  | `organizationUnitId` | [OrganizationUnitModel](OrganizationUnit/README.md) |
|  | `academicLevelIds[]` | [AcademicLevelModel](AcademicLevel/README.md) |
| [HousingApplicationModel](HousingApplication/README.md) | `studentId` | [StudentModel](Student/README.md) |
|  | `enrollmentId` | [StudentProgramEnrollmentModel](StudentProgramEnrollment/README.md) |
|  | `academicYearId` | [AcademicYearModel](AcademicYear/README.md) |
|  | `academicTermId` | [AcademicTermModel](AcademicTerm/README.md) |
|  | `campusId` | [OrganizationUnitModel](OrganizationUnit/README.md) |
|  | `preferredRoommateIds[]` | [StudentModel](Student/README.md) |
|  | `formSubmissionId` | [FormSubmissionModel](FormSubmission/README.md) |
|  | `workflowDefinitionId` | [WorkflowDefinitionModel](WorkflowDefinition/README.md) |
|  | `workflowInstanceId` | [WorkflowInstanceModel](WorkflowInstance/README.md) |
|  | `previousApplicationId` | [HousingApplicationModel](HousingApplication/README.md) |
|  | `decidedBy` | [UserModel](User/README.md) |
| [HousingAllocationModel](HousingAllocation/README.md) | `housingApplicationId` | [HousingApplicationModel](HousingApplication/README.md) |
|  | `studentId` | [StudentModel](Student/README.md) |
|  | `roomId` | [HousingRoomModel](HousingRoom/README.md) |
|  | `academicYearId` | [AcademicYearModel](AcademicYear/README.md) |
|  | `academicTermId` | [AcademicTermModel](AcademicTerm/README.md) |
|  | `allocatedBy` | [UserModel](User/README.md) |
|  | `checkIn.recordedBy` | [UserModel](User/README.md) |
|  | `checkOut.recordedBy` | [UserModel](User/README.md) |
|  | `previousAllocationId` | [HousingAllocationModel](HousingAllocation/README.md) |
|  | `endedBy` | [UserModel](User/README.md) |
| [StudentServiceRequestModel](StudentServiceRequest/README.md) | `studentId` | [StudentModel](Student/README.md) |
|  | `enrollmentId` | [StudentProgramEnrollmentModel](StudentProgramEnrollment/README.md) |
|  | `related.subjectId` | [HousingAllocationModel](HousingAllocation/README.md) or [StudentTermRegistrationModel](StudentTermRegistration/README.md) or [CourseOfferingModel](CourseOffering/README.md) or [StudentInvoiceModel](StudentInvoice/README.md) |
|  | `handlingUnitId` | [OrganizationUnitModel](OrganizationUnit/README.md) |
|  | `assignedPositionId` | [UserPositionModel](UserPosition/README.md) |
|  | `messages[].sentBy` | [UserModel](User/README.md) |
|  | `formSubmissionId` | [FormSubmissionModel](FormSubmission/README.md) |
|  | `workflowDefinitionId` | [WorkflowDefinitionModel](WorkflowDefinition/README.md) |
|  | `workflowInstanceId` | [WorkflowInstanceModel](WorkflowInstance/README.md) |
|  | `resolution.resolvedBy` | [UserModel](User/README.md) |
|  | `previousRequestId` | [StudentServiceRequestModel](StudentServiceRequest/README.md) |

**No links beyond the shared ones:** [PermissionCategoryModel](PermissionCategory/README.md), [IPModel](IP/README.md), [ImportTargetModel](ImportTarget/README.md), [ProductModel](Product/README.md), [SponsorModel](Sponsor/README.md), [AcademicLevelModel](AcademicLevel/README.md), [CohortModel](Cohort/README.md), [StudyModeModel](StudyMode/README.md), [ProgramTypeModel](ProgramType/README.md), [EnrollmentGroupTypeModel](EnrollmentGroupType/README.md).

## What points to each model

Useful before you change or delete something.

| Model | Used by |
| --- | --- |
| [OrganizationModel](Organization/README.md) | AuditLog (`targetTenantId`); Organization (`parentOrg`); Person (`tenantIds[]`); Stamp (`organizationId`); TenantConnection (`requesterTenantId`, `targetTenantId`) |
| [OrganizationUnitTypeModel](OrganizationUnitType/README.md) | OrganizationUnitType (`allowedParentTypeIds[]`); OrganizationUnit (`typeId`) |
| [OrganizationUnitModel](OrganizationUnit/README.md) | AcademicYear (`organizationUnitId`); Course (`organizationUnitId`); Program (`organizationUnitId`); PathwayChoiceWindow (`organizationUnitId`); AcademicPolicyVersion (`organizationUnitId`, `campusIds[]`); StudentProgramEnrollment (`campusId`); CMSContent (`organizationUnitId`); Delegation (`organizationUnitId`); LetterHeaderFooterVersion (`organizationUnitId`); RegistrationCampaign (`organizationUnitId`, `campusIds[]`, `windows[].reviewAssignment.groups[].stepAssignments[].approverOrgUnitIds[]`); OrganizationUnit (`parentId`); StaffAccess (`organizationUnitId`); Stamp (`organizationUnitId`); UserPosition (`organizationUnitId`); WorkflowDefinition (`organizationUnitId`, `steps[].orgunitId`); WorkflowInstance (`organizationUnitId`); WorkflowTask (`orgunitId`); AdmissionApplication (`choices[].campusId`); InitialStudentRegistration (`placement.campusId`); StudentClassGroup (`campusId`, `organizationUnitId`); CourseOffering (`offeringUnitId`, `campusId`); LearningSpace (`campusId`, `organizationUnitId`); QuestionBank (`ownerUnitId`); GradeReportSubmission (`offeringUnitId`); StudentHold (`responsibleUnitId`); GraduationApplication (`clearances[].organizationUnitId`); TranscriptFormatVersion (`organizationUnitId`); FeeScheduleVersion (`organizationUnitId`, `campusIds[]`); HousingRoom (`campusId`, `organizationUnitId`); HousingApplication (`campusId`); StudentServiceRequest (`handlingUnitId`); FinancialPolicyVersion (`campusIds[]`); DisciplinaryCase (`handlingUnitId`, `decision.communityService.supervisingUnitId`, `appeal.previousDecision.communityService.supervisingUnitId`) |
| [TenantMembershipModel](TenantMembership/README.md) | ActiveSession (`membershipId`); Notification (`recipientMembershipId`); StaffAccess (`membershipId`); WorkflowTask (`assignedMembershipId`); InitialStudentRegistration (`result.tenantMembershipId`) |
| [UserModel](User/README.md) | PlatformSession (`userId`, `revokedBy`); ActiveSession (`userId`, `revokedBy`); AuditLog (`actorId`, `actingForId`); CMSContent (`publishedBy`); Delegation (`delegator`, `delegatee`, `revokedBy`, `activatedBy`, `rejectedBy`); DocumentRevocation (`revokedBy`); FormSubmission (`submittedBy`); ImportBatch (`importedBy`); IssuedDocument (`requestedBy`, `issuedBy`); StaffAccess (`grantedBy`); TenantMembership (`userId`); UserPosition (`userID`, `delegated_personnel`, `assignedBy`); WorkflowInstance (`requestedBy`); WorkflowTask (`decidedBy`); AdmissionApplication (`applicantUserId`, `submittedOnBehalfBy`, `decision.decidedBy`); InitialStudentRegistration (`userId`, `identityVerification.verifiedBy`, `steps[].completedBy`, `finalization.finalizedBy`); RegistrationExceptionRequest (`requestedBy`, `cancelledBy`); TeachingAssignment (`userId`, `assignedBy`); StudentAdvisingAssignment (`advisorUserId`, `assignedBy`); StudentTermRegistration (`finalization.finalizedBy`, `financialCheck.waivedBy`); CourseSelectionRequest (`application.appliedBy`); ClassSession (`attendance.takenBy`); AttendanceRecord (`excuse.approvedBy`, `recordedBy`, `corrections[].changedBy`); CourseTeachingPlan (`publishedBy`); CourseLearningMaterial (`publishedBy`); AssessmentVersion (`publishedBy`); StudentAssessmentAssignment (`overrides.approvedBy`, `assignedBy`); AssessmentAttempt (`voidedBy`); AssessmentGradingRecord (`gradedBy`, `enteredBy`); AssessmentResult (`finalizedBy`); CourseResult (`approvedBy`); GradeReportSubmission (`submittedBy`, `application.appliedBy`); GradeChangeRequest (`requestedBy`, `decision.decidedBy`, `application.appliedBy`); StudentHold (`placedBy`, `waivers[].grantedBy`, `release.releasedBy`); AcademicCreditRecognition (`approvedBy`, `revokedBy`); StudentAcademicStanding (`decision.decidedBy`); GraduationApplication (`clearances[].clearedBy`, `decision.decidedBy`, `conferral.conferredBy`); DocumentIssuanceRequest (`requestedBy`, `delivery.deliveredBy`, `cancelledBy`); IssuedDocumentRender (`renderedBy`); StudentInvoice (`discounts[].approvedBy`, `issuedBy`, `voidedBy`); Payment (`allocations[].allocatedBy`, `verification.verifiedBy`, `reversedBy`); StudentAccountTransaction (`postedBy`); HousingApplication (`decidedBy`); HousingAllocation (`allocatedBy`, `checkIn.recordedBy`, `checkOut.recordedBy`, `endedBy`); StudentServiceRequest (`messages[].sentBy`, `resolution.resolvedBy`); TenantConnection (`requestedBy`, `approvedByTarget`); FinancialPolicyVersion (`publishedBy`); StudentCostSharingAccount (`agreement.decidedBy`); StudentServiceChoice (`decidedBy`); StudentServiceCost (`postedBy`, `reversedBy`); StudentAllowancePayment (`approvedBy`); CertificateDecision (`decidedBy`); StudentSponsorship (`decidedBy`, `endedBy`); FinancialPolicyChangeRequest (`requestedBy`, `decidedBy`); ReadmissionRequest (`decision.decidedBy`, `requestedBy`); DisciplinaryCase (`reportedBy`, `decision.decidedBy`, `appeal.decidedBy`, `appeal.previousDecision.decidedBy`, `communityServiceProgress.confirmedBy`) |
| [PersonModel](Person/README.md) | ImportRow (`result.personId`); IssuedDocument (`personId`, `signatories[].personId`); Student (`personId`); User (`personId`); AdmissionApplication (`personId`); InitialStudentRegistration (`personId`); RegistrationExceptionRequest (`personId`); StudentInvoice (`personId`); Payment (`personId`) |
| [UserPositionModel](UserPosition/README.md) | Delegation (`fromPosition`); ImportRow (`result.appointmentId`); WorkflowTask (`assignedPositionId`); TeachingAssignment (`userPositionId`); StudentAdvisingAssignment (`userPositionId`); CourseSelectionRequest (`advisorPositionId`); QuestionBank (`access[].userPositionId`); StudentServiceRequest (`assignedPositionId`) |
| [PermissionModel](Permission/README.md) | Delegation (`permissionIds[]`); Group (`lstOfPrms[]`); OrganizationIntegration (`permissionIds[]`); StaffAccess (`addPrms[]`, `restrictedPrms[]`) |
| [PermissionCategoryModel](PermissionCategory/README.md) | Permission (`category`) |
| [GroupModel](Group/README.md) | StaffAccess (`group[]`) |
| [DelegationModel](Delegation/README.md) | AuditLog (`delegationId`) |
| [WorkflowDefinitionModel](WorkflowDefinition/README.md) | PathwayChoiceWindow (`approvalWorkflowDefinitionId`, `choiceWorkflowDefinitionId`); AcademicPolicyVersion (`creditLoadRules.underloadWorkflowDefinitionId`, `creditLoadRules.overloadWorkflowDefinitionId`, `readmissionRules.workflowDefinitionId`); RegistrationCampaign (`windows[].reviewAssignment.workflowDefinitionId`, `windows[].reviewAssignment.groups[].workflowDefinitionId`, `approvalWorkflowDefinitionId`); WorkflowInstance (`definitionId`); AdmissionApplication (`workflowDefinitionId`); InitialStudentRegistration (`workflowDefinitionId`); RegistrationExceptionRequest (`workflowDefinitionId`); StudentTermRegistration (`workflowDefinitionId`); CourseSelectionRequest (`workflowDefinitionId`); AssessmentSchemeVersion (`workflowDefinitionId`); AssessmentVersion (`workflowDefinitionId`); GradeReportSubmission (`workflowDefinitionId`); GradeChangeRequest (`workflowDefinitionId`); AcademicCreditRecognition (`workflowDefinitionId`); StudentAcademicStanding (`workflowDefinitionId`); GraduationApplication (`workflowDefinitionId`); DocumentIssuanceRequest (`workflowDefinitionId`); FeeScheduleVersion (`approvalWorkflowDefinitionId`); HousingApplication (`workflowDefinitionId`); StudentServiceRequest (`workflowDefinitionId`); ReadmissionRequest (`workflowDefinitionId`); DisciplinaryCase (`workflowDefinitionId`) |
| [WorkflowInstanceModel](WorkflowInstance/README.md) | PathwayChoiceWindow (`approvalWorkflowInstanceId`); StudentProgramPlacement (`workflowInstanceId`); StudentPathwayChoice (`workflowInstanceId`); CMSContent (`workflowInstanceId`); RegistrationCampaign (`approvalWorkflowInstanceId`); WorkflowTask (`instanceId`); AdmissionApplication (`workflowInstanceId`); InitialStudentRegistration (`workflowInstanceId`); RegistrationExceptionRequest (`workflowInstanceId`); StudentTermRegistration (`creditLimit.exceptionWorkflowInstanceId`, `workflowInstanceId`); CourseSelectionRequest (`workflowInstanceId`); CourseTeachingPlan (`approvalWorkflowInstanceId`); AssessmentSchemeVersion (`workflowInstanceId`); AssessmentVersion (`workflowInstanceId`); GradeReportSubmission (`workflowInstanceId`); GradeChangeRequest (`workflowInstanceId`); AcademicCreditRecognition (`workflowInstanceId`); StudentAcademicStanding (`workflowInstanceId`); GraduationApplication (`workflowInstanceId`); DocumentIssuanceRequest (`workflowInstanceId`); FeeScheduleVersion (`approvalWorkflowInstanceId`); StudentInvoice (`discounts[].workflowInstanceId`); Payment (`workflowInstanceId`); StudentAccountTransaction (`workflowInstanceId`); HousingApplication (`workflowInstanceId`); StudentServiceRequest (`workflowInstanceId`); ReadmissionRequest (`workflowInstanceId`); DisciplinaryCase (`workflowInstanceId`) |
| [FormDefinitionModel](FormDefinition/README.md) | PathwayChoiceWindow (`formDefinitionId`); FormDefinition (`previousVersionId`); FormSubmission (`definitionId`); RegistrationCampaign (`windows[].formDefinitionId`) |
| [FormSubmissionModel](FormSubmission/README.md) | FormSubmission (`previousSubmissionId`); WorkflowInstance (`formSubmissionId`); AdmissionApplication (`formSubmissionId`); InitialStudentRegistration (`formSubmissionId`); StudentTermRegistration (`formSubmissionId`); CourseSelectionRequest (`formSubmissionId`); AcademicCreditRecognition (`formSubmissionId`); HousingApplication (`formSubmissionId`); StudentServiceRequest (`formSubmissionId`) |
| [ImportTargetModel](ImportTarget/README.md) | ImportTemplate (`targetId`) |
| [ImportTemplateModel](ImportTemplate/README.md) | ImportBatch (`templateId`) |
| [ImportBatchModel](ImportBatch/README.md) | ImportRow (`batchId`) |
| [LetterHeaderFooterVersionModel](LetterHeaderFooterVersion/README.md) | IssuedDocument (`letterHeaderFooterVersionId`); IssuedDocumentRender (`letterHeaderFooterVersionId`) |
| [StampModel](Stamp/README.md) | IssuedDocument (`stamps[].stampId`) |
| [AcademicYearModel](AcademicYear/README.md) | AcademicTerm (`academicYearId`); FeeScheduleVersion (`academicYearId`); HousingApplication (`academicYearId`); HousingAllocation (`academicYearId`); FinancialPolicyVersion (`academicYearIds[]`); StudentSponsorship (`academicYearIds[]`) |
| [AcademicTermModel](AcademicTerm/README.md) | RegistrationCampaign (`academicTermId`); IssuedDocument (`academicTermId`, `transcript.terms[].academicTermId`); StudentClassGroup (`academicTermId`); CourseOffering (`academicTermId`); StudentAdvisingAssignment (`academicTermId`); StudentTermRegistration (`academicTermId`); CourseSelectionRequest (`academicTermId`); StudentCourseRegistration (`academicTermId`); TimetableEntry (`academicTermId`); ClassSession (`academicTermId`); ELearningCourse (`academicTermId`); CourseResult (`academicTermId`); GradeReportSubmission (`academicTermId`); GradeChangeRequest (`academicTermId`); AcademicCreditRecognition (`effectiveTermId`); StudentAcademicStanding (`academicTermId`); GraduationApplication (`graduationTermId`); DocumentIssuanceRequest (`academicTermId`); StudentInvoice (`academicTermId`); StudentAccountTransaction (`academicTermId`); HousingApplication (`academicTermId`); HousingAllocation (`academicTermId`); StudentServiceCost (`academicTermId`); StudentSponsorship (`academicTermIds[]`); FinancialPolicyChangeRequest (`academicTermId`); ReadmissionRequest (`returnTermId`); DisciplinaryCase (`decision.termId`, `appeal.previousDecision.termId`) |
| [CourseModel](Course/README.md) | CourseVersion (`courseId`); CurriculumVersion (`requirements[].prerequisites[].courseId`, `requirements[].corequisiteCourseIds[]`); CourseOffering (`courseId`); StudentCourseRegistration (`courseId`); ELearningCourse (`courseId`); QuestionBank (`courseIds[]`); Question (`courseIds[]`); ReadmissionRequest (`coursesToRepeat[].courseId`) |
| [CourseVersionModel](CourseVersion/README.md) | Course (`currentVersionId`); CourseVersion (`previousVersionId`); CurriculumVersion (`requirements[].courseVersionId`, `requirements[].prerequisites[].acceptedCourseVersionIds[]`); CourseOffering (`courseVersionId`); StudentCourseRegistration (`courseVersionId`); ELearningCourse (`courseVersionId`); Question (`learningOutcomes[].courseVersionId`); CourseResult (`courseVersionId`) |
| [AcademicLevelModel](AcademicLevel/README.md) | AcademicYear (`academicLevelIds[]`); CourseVersion (`academicLevelIds[]`); Program (`academicLevels[]`); CurriculumVersion (`academicLevelIds[]`, `requirements[].academicLevelId`); AcademicPolicyVersion (`academicLevelIds[]`); RegistrationCampaign (`academicLevelIds[]`); AdmissionApplication (`choices[].academicLevelId`); InitialStudentRegistration (`placement.academicLevelId`); StudentClassGroup (`academicLevelId`); GraduationApplication (`academicLevelId`); TranscriptFormatVersion (`academicLevelIds[]`); FeeScheduleVersion (`academicLevelIds[]`); HousingRoom (`academicLevelIds[]`); FinancialPolicyVersion (`academicLevelIds[]`) |
| [CohortModel](Cohort/README.md) | PathwayChoiceWindow (`cohortIds[]`); StudentProgramEnrollment (`cohortId`); LetterHeaderFooterVersion (`cohortIds[]`); RegistrationCampaign (`cohortIds[]`); AdmissionApplication (`cohortId`); InitialStudentRegistration (`placement.cohortId`); StudentClassGroup (`cohortIds[]`); StudentAdvisingAssignment (`cohortId`); TranscriptFormatVersion (`cohortIds[]`); FeeScheduleVersion (`cohortIds[]`); FinancialPolicyVersion (`cohortIds[]`) |
| [StudyModeModel](StudyMode/README.md) | AcademicYear (`studyModeIds[]`); CurriculumVersion (`studyModeIds[]`); AcademicPolicyVersion (`studyModeIds[]`); StudentProgramEnrollment (`studyModeId`); RegistrationCampaign (`studyModeIds[]`); AdmissionApplication (`choices[].studyModeId`); InitialStudentRegistration (`placement.studyModeId`); StudentClassGroup (`studyModeId`); CourseOffering (`studyModeId`); FeeScheduleVersion (`studyModeIds[]`); FinancialPolicyVersion (`studyModeIds[]`) |
| [ProgramModel](Program/README.md) | ProgramPathwayVersion (`entryProgramId`, `decisionProgramId`); ProgramPathway (`fromProgramId`, `toProgramId`); PathwayChoiceWindow (`entryProgramId`, `decisionProgramId`, `options[].programId`); CurriculumVersion (`programId`); AcademicPolicyVersion (`programIds[]`); StudentProgramEnrollment (`programId`); RegistrationCampaign (`programIds[]`); AdmissionApplication (`choices[].programId`); InitialStudentRegistration (`placement.programId`); StudentClassGroup (`programId`); StudentAdvisingAssignment (`programId`); GraduationApplication (`awardProgramId`); TranscriptFormatVersion (`programIds[]`); FeeScheduleVersion (`programIds[]`); FinancialPolicyVersion (`programIds[]`) |
| [ProgramTypeModel](ProgramType/README.md) | Program (`programType`) |
| [ProgramPathwayVersionModel](ProgramPathwayVersion/README.md) | ProgramPathwayVersion (`supersedesVersionId`); ProgramPathway (`versionId`); PathwayChoiceWindow (`pathwayVersionId`); StudentProgramEnrollment (`pathwayVersionId`); InitialStudentRegistration (`placement.pathwayVersionId`) |
| [ProgramPathwayModel](ProgramPathway/README.md) | PathwayChoiceWindow (`options[].pathwayId`); StudentProgramPlacement (`pathwayId`) |
| [PathwayChoiceWindowModel](PathwayChoiceWindow/README.md) | StudentPathwayChoice (`windowId`) |
| [CurriculumVersionModel](CurriculumVersion/README.md) | CurriculumVersion (`previousVersionId`); StudentProgramEnrollment (`curriculumVersionId`); StudentProgramPlacement (`curriculumVersionId`); InitialStudentRegistration (`placement.curriculumVersionId`); StudentClassGroup (`curriculumVersionId`); CourseOffering (`curriculumRequirements[].curriculumVersionId`); StudentTermRegistration (`curriculumVersionId`); CourseSelectionRequest (`additions[].curriculumVersionId`, `removals[].curriculumVersionId`, `resultingLoad[].curriculumVersionId`); StudentCourseRegistration (`creditApplications[].curriculumVersionId`); CourseResult (`creditApplications[].curriculumVersionId`); AcademicCreditRecognition (`curriculumVersionId`); StudentAcademicStanding (`curriculumVersionId`); GraduationApplication (`curriculumVersionId`) |
| [GradingScaleVersionModel](GradingScaleVersion/README.md) | GradingScaleVersion (`previousVersionId`); AcademicPolicyVersion (`gradingScaleVersionId`); IssuedDocument (`transcript.gradingScaleVersionIds[]`, `transcript.terms[].courses[].gradingScaleVersionId`); AssessmentSchemeVersion (`gradingScaleVersionId`); CourseResult (`gradingScaleVersionId`) |
| [AcademicPolicyVersionModel](AcademicPolicyVersion/README.md) | AcademicPolicyVersion (`previousVersionId`); StudentProgramEnrollment (`academicPolicyVersionId`); StudentProgramPlacement (`academicPolicyVersionId`); IssuedDocument (`transcript.academicPolicyVersionId`); InitialStudentRegistration (`placement.academicPolicyVersionId`); StudentTermRegistration (`academicPolicyVersionId`); CourseResult (`academicPolicyVersionId`); StudentAcademicStanding (`academicPolicyVersionId`); GraduationApplication (`academicPolicyVersionId`) |
| [EnrollmentGroupTypeModel](EnrollmentGroupType/README.md) | StudentEnrollmentGroup (`groupTypeId`) |
| [RegistrationCampaignModel](RegistrationCampaign/README.md) | RegistrationCampaign (`previousVersionId`); WorkflowInstance (`reviewContext.campaignId`); AdmissionApplication (`campaignId`); InitialStudentRegistration (`campaignId`); RegistrationExceptionRequest (`campaignId`); StudentTermRegistration (`campaignId`) |
| [RegistrationExceptionRequestModel](RegistrationExceptionRequest/README.md) | AdmissionApplication (`registrationExceptionRequestId`); InitialStudentRegistration (`registrationExceptionRequestId`); StudentTermRegistration (`registrationExceptionRequestId`) |
| [StudentModel](Student/README.md) | StudentIdentifier (`studentId`); StudentEnrollmentGroup (`studentId`); StudentProgramEnrollment (`studentId`); ImportRow (`result.studentId`); IssuedDocument (`studentId`); TenantMembership (`studentId`); InitialStudentRegistration (`result.studentId`); StudentTermRegistration (`studentId`); StudentCourseRegistration (`studentId`); AttendanceRecord (`studentId`); StudentAssessmentAssignment (`studentId`); AssessmentAttempt (`studentId`); StudentAssessmentResponse (`studentId`); AssessmentResult (`studentId`); CourseResult (`studentId`); GradeReportSubmission (`entries[].studentId`); GradeChangeRequest (`studentId`); StudentHold (`studentId`); AcademicCreditRecognition (`studentId`); StudentAcademicStanding (`studentId`); GraduationApplication (`studentId`); DocumentIssuanceRequest (`studentId`); StudentInvoice (`studentId`); Payment (`studentId`); StudentAccountTransaction (`studentId`); HousingApplication (`studentId`, `preferredRoommateIds[]`); HousingAllocation (`studentId`); StudentServiceRequest (`studentId`); StudentCostSharingAccount (`studentId`); StudentServiceChoice (`studentId`); StudentServiceCost (`studentId`); StudentAllowancePayment (`studentId`); CertificateDecision (`studentId`); StudentSponsorship (`studentId`); FinancialPolicyChangeRequest (`studentId`); ReadmissionRequest (`studentId`); DisciplinaryCase (`studentId`) |
| [StudentIdentifierModel](StudentIdentifier/README.md) | StudentProgramEnrollment (`studentIdentifierId`); ImportRow (`result.studentIdentifierId`); InitialStudentRegistration (`result.studentIdentifierId`) |
| [StudentEnrollmentGroupModel](StudentEnrollmentGroup/README.md) | StudentProgramEnrollment (`enrollmentGroupId`); ImportRow (`result.enrollmentGroupId`); InitialStudentRegistration (`placement.enrollmentGroupId`) |
| [StudentProgramEnrollmentModel](StudentProgramEnrollment/README.md) | PathwayChoiceWindow (`excludedEnrollments[].enrollmentId`, `targetEnrollmentId`); StudentProgramEnrollment (`previousEnrollmentId`); StudentProgramPlacement (`enrollmentId`); StudentPathwayChoice (`enrollmentId`); RegistrationCampaign (`targetEnrollmentId`); ImportRow (`result.programEnrollmentId`); IssuedDocument (`programEnrollmentId`); InitialStudentRegistration (`result.enrollmentId`); RegistrationExceptionRequest (`targetEnrollmentId`); StudentAdvisingAssignment (`enrollmentId`); StudentTermRegistration (`enrollmentId`); CourseSelectionRequest (`enrollmentId`); StudentCourseRegistration (`creditApplications[].enrollmentId`); CourseResult (`creditApplications[].enrollmentId`); StudentHold (`enrollmentId`); AcademicCreditRecognition (`enrollmentId`, `sourceEnrollmentId`); StudentAcademicStanding (`enrollmentId`); GraduationApplication (`enrollmentId`); DocumentIssuanceRequest (`enrollmentId`); StudentInvoice (`enrollmentId`); StudentAccountTransaction (`enrollmentId`); HousingApplication (`enrollmentId`); StudentServiceRequest (`enrollmentId`); StudentCostSharingAccount (`enrollmentId`); StudentServiceChoice (`enrollmentId`); StudentServiceCost (`enrollmentId`); StudentAllowancePayment (`enrollmentId`); CertificateDecision (`enrollmentId`); StudentSponsorship (`enrollmentId`); FinancialPolicyChangeRequest (`enrollmentId`); ReadmissionRequest (`enrollmentId`) |
| [StudentProgramPlacementModel](StudentProgramPlacement/README.md) | StudentProgramPlacement (`previousPlacementId`); StudentPathwayChoice (`currentPlacementId`); ImportRow (`result.programPlacementId`); InitialStudentRegistration (`result.placementId`); StudentTermRegistration (`placementId`); StudentAcademicStanding (`placementId`); GraduationApplication (`placementId`) |
| [StudentPathwayChoiceModel](StudentPathwayChoice/README.md) | StudentProgramPlacement (`studentChoiceId`) |
| [AdmissionApplicationModel](AdmissionApplication/README.md) | AdmissionApplication (`previousApplicationId`); InitialStudentRegistration (`admissionApplicationId`); RegistrationExceptionRequest (`admissionApplicationId`, `usage.subjectId`); StudentInvoice (`source.subjectId`) |
| [InitialStudentRegistrationModel](InitialStudentRegistration/README.md) | InitialStudentRegistration (`previousRegistrationId`); RegistrationExceptionRequest (`usage.subjectId`); StudentInvoice (`source.subjectId`) |
| [CourseOfferingModel](CourseOffering/README.md) | TeachingAssignment (`courseOfferingId`); CourseSelectionRequest (`additions[].courseOfferingId`, `removals[].courseOfferingId`, `resultingLoad[].courseOfferingId`); StudentCourseRegistration (`courseOfferingId`); TimetableEntry (`courseOfferingId`); ClassSession (`courseOfferingId`); AttendanceRecord (`courseOfferingId`); ELearningCourse (`courseOfferingId`); CourseTeachingPlan (`courseOfferingId`); CourseLearningMaterial (`courseOfferingId`); AssessmentSchemeVersion (`courseOfferingId`); Assessment (`courseOfferingId`); StudentAssessmentAssignment (`courseOfferingId`); CourseResult (`courseOfferingId`); GradeReportSubmission (`courseOfferingId`); GradeChangeRequest (`courseOfferingId`); StudentServiceRequest (`related.subjectId`) |
| [TeachingAssignmentModel](TeachingAssignment/README.md) | TeachingAssignment (`substituteForId`); TimetableEntry (`teachingAssignmentIds[]`); ClassSession (`teachingAssignmentId`); CourseLearningMaterial (`teachingAssignmentId`); Assessment (`teachingAssignmentId`); AssessmentGradingRecord (`teachingAssignmentId`); GradeReportSubmission (`teachingAssignmentId`) |
| [StudentAdvisingAssignmentModel](StudentAdvisingAssignment/README.md) | StudentAdvisingAssignment (`substituteForId`); CourseSelectionRequest (`advisingAssignmentId`) |
| [StudentClassGroupModel](StudentClassGroup/README.md) | StudentClassGroup (`previousClassGroupId`); CourseOffering (`classGroupIds[]`); TeachingAssignment (`classGroupIds[]`); StudentAdvisingAssignment (`classGroupId`); StudentTermRegistration (`classGroupId`); StudentCourseRegistration (`classGroupId`); TimetableEntry (`classGroupIds[]`); ClassSession (`classGroupIds[]`); CourseLearningMaterial (`audience.classGroupIds[]`); AssessmentVersion (`audience.classGroupIds[]`); StudentAssessmentAssignment (`classGroupId`) |
| [StudentTermRegistrationModel](StudentTermRegistration/README.md) | IssuedDocument (`termRegistrationId`); RegistrationExceptionRequest (`usage.subjectId`); StudentTermRegistration (`previousRegistrationId`); CourseSelectionRequest (`termRegistrationId`); StudentCourseRegistration (`creditApplications[].termRegistrationId`); StudentAcademicStanding (`termRegistrationId`); StudentInvoice (`source.subjectId`); StudentServiceRequest (`related.subjectId`); StudentServiceCost (`source.subjectId`) |
| [CourseSelectionRequestModel](CourseSelectionRequest/README.md) | CourseSelectionRequest (`previousRequestId`); StudentCourseRegistration (`sourceRequestId`, `droppedByRequestId`) |
| [StudentCourseRegistrationModel](StudentCourseRegistration/README.md) | IssuedDocument (`registrationSlip.courses[].studentCourseRegistrationId`); CourseSelectionRequest (`additions[].studentCourseRegistrationId`, `removals[].studentCourseRegistrationId`, `resultingLoad[].studentCourseRegistrationId`); AttendanceRecord (`studentCourseRegistrationId`); StudentAssessmentAssignment (`studentCourseRegistrationId`); AssessmentAttempt (`studentCourseRegistrationId`); AssessmentResult (`studentCourseRegistrationId`); CourseResult (`studentCourseRegistrationId`); GradeReportSubmission (`entries[].studentCourseRegistrationId`); GradeChangeRequest (`studentCourseRegistrationId`); StudentInvoice (`lines[].studentCourseRegistrationId`) |
| [LearningSpaceModel](LearningSpace/README.md) | TimetableEntry (`learningSpaceId`); ClassSession (`learningSpaceId`) |
| [TimetableEntryModel](TimetableEntry/README.md) | TimetableEntry (`previousEntryId`); ClassSession (`timetableEntryId`) |
| [ClassSessionModel](ClassSession/README.md) | ClassSession (`rescheduledToId`); AttendanceRecord (`classSessionId`); CourseTeachingPlan (`units[].activities[].schedule[].classSessionId`) |
| [ELearningCourseModel](ELearningCourse/README.md) | ELearningCourse (`copiedFromId`); CourseTeachingPlan (`eLearningCourseId`); CourseLearningMaterial (`eLearningCourseId`); Assessment (`eLearningCourseId`) |
| [CourseTeachingPlanModel](CourseTeachingPlan/README.md) | ClassSession (`courseTeachingPlanId`); CourseTeachingPlan (`previousVersionId`); CourseLearningMaterial (`courseTeachingPlanId`); Assessment (`courseTeachingPlanId`) |
| [CourseLearningMaterialModel](CourseLearningMaterial/README.md) | CourseLearningMaterial (`familyId`, `previousVersionId`, `copiedFromId`) |
| [QuestionBankModel](QuestionBank/README.md) | Question (`bankId`); AssessmentVersion (`sections[].items[].pool.bankId`) |
| [QuestionModel](Question/README.md) | Question (`familyId`, `previousVersionId`); AssessmentVersion (`sections[].items[].questionId`, `sections[].items[].pool.questionIds[]`); AssessmentAttempt (`items[].questionId`); StudentAssessmentResponse (`questionId`) |
| [AssessmentSchemeVersionModel](AssessmentSchemeVersion/README.md) | AssessmentSchemeVersion (`previousVersionId`); Assessment (`assessmentSchemeVersionId`); CourseResult (`assessmentSchemeVersionId`) |
| [AssessmentModel](Assessment/README.md) | AssessmentVersion (`assessmentId`); StudentAssessmentAssignment (`assessmentId`); AssessmentAttempt (`assessmentId`); AssessmentResult (`assessmentId`) |
| [AssessmentVersionModel](AssessmentVersion/README.md) | Assessment (`currentVersionId`); AssessmentVersion (`previousVersionId`); StudentAssessmentAssignment (`assessmentVersionId`); AssessmentAttempt (`assessmentVersionId`); AssessmentResult (`assessmentVersionId`) |
| [StudentAssessmentAssignmentModel](StudentAssessmentAssignment/README.md) | AssessmentAttempt (`assignmentId`); AssessmentResult (`assignmentId`) |
| [AssessmentAttemptModel](AssessmentAttempt/README.md) | StudentAssessmentResponse (`attemptId`); AssessmentGradingRecord (`attemptId`); AssessmentResult (`attemptId`) |
| [StudentAssessmentResponseModel](StudentAssessmentResponse/README.md) | AssessmentGradingRecord (`responseId`) |
| [AssessmentResultModel](AssessmentResult/README.md) | CourseResult (`componentScores[].contributingResultIds[]`); GradeChangeRequest (`disputedAssessmentResultIds[]`) |
| [CourseResultModel](CourseResult/README.md) | IssuedDocument (`transcript.terms[].courses[].courseResultId`); CourseResult (`previousResultId`); GradeReportSubmission (`entries[].courseResultId`); GradeChangeRequest (`courseResultId`, `application.resultingCourseResultId`); AcademicCreditRecognition (`lines[].sourceCourses[].courseResultId`); StudentAcademicStanding (`courseResultIds[]`); GraduationApplication (`audit.requirements[].courseResultId`); ReadmissionRequest (`coursesToRepeat[].courseResultId`) |
| [GradeReportSubmissionModel](GradeReportSubmission/README.md) | GradeReportSubmission (`previousSubmissionId`) |
| [GradeChangeRequestModel](GradeChangeRequest/README.md) | CourseResult (`gradeChangeRequestId`); GradeChangeRequest (`previousRequestId`) |
| [StudentAcademicStandingModel](StudentAcademicStanding/README.md) | IssuedDocument (`transcript.terms[].academicStandingId`); StudentHold (`source.subjectId`); StudentAcademicStanding (`previousStandingId`); ReadmissionRequest (`standingId`) |
| [DisciplinaryCaseModel](DisciplinaryCase/README.md) | StudentHold (`source.subjectId`); ReadmissionRequest (`disciplinaryCaseId`); DisciplinaryCase (`previousCaseId`) |
| [AcademicCreditRecognitionModel](AcademicCreditRecognition/README.md) | IssuedDocument (`transcript.recognizedCredits[].creditRecognitionId`); AcademicCreditRecognition (`previousRecognitionId`); StudentAcademicStanding (`creditRecognitionIds[]`); GraduationApplication (`audit.requirements[].creditRecognitionId`) |
| [GraduationApplicationModel](GraduationApplication/README.md) | IssuedDocument (`transcript.graduationApplicationId`, `certificate.graduationApplicationId`); GraduationApplication (`previousApplicationId`); StudentInvoice (`source.subjectId`); CertificateDecision (`graduationApplicationId`); DocumentIssuanceRequest (`graduationApplicationId`) |
| [StudentHoldModel](StudentHold/README.md) | GraduationApplication (`clearances[].holdId`); DocumentIssuanceRequest (`eligibility.blockingHoldIds[]`) |
| [IssuedDocumentModel](IssuedDocument/README.md) | DocumentRevocation (`documentId`); IssuedDocument (`replacesId`); StudentTermRegistration (`currentSlipDocumentId`); GradeChangeRequest (`application.affectedDocumentIds[]`); GraduationApplication (`conferral.certificateDocumentId`, `conferral.temporaryCertificateDocumentId`); DocumentIssuanceRequest (`issuance.issuedDocumentId`); IssuedDocumentRender (`issuedDocumentId`); Payment (`receiptDocumentId`); CertificateDecision (`issuedDocumentId`) |
| [TranscriptFormatVersionModel](TranscriptFormatVersion/README.md) | IssuedDocument (`transcriptFormatVersionId`); TranscriptFormatVersion (`previousVersionId`); IssuedDocumentRender (`transcriptFormatVersionId`) |
| [DocumentIssuanceRequestModel](DocumentIssuanceRequest/README.md) | IssuedDocument (`issuanceRequestId`); IssuedDocumentRender (`issuanceRequestId`); StudentInvoice (`source.subjectId`) |
| [IssuedDocumentRenderModel](IssuedDocumentRender/README.md) | IssuedDocument (`currentRenderId`) |
| [FeeScheduleVersionModel](FeeScheduleVersion/README.md) | FeeScheduleVersion (`previousVersionId`); StudentInvoice (`feeScheduleVersionId`); StudentServiceCost (`feeScheduleVersionId`) |
| [StudentInvoiceModel](StudentInvoice/README.md) | StudentHold (`source.subjectId`); DocumentIssuanceRequest (`invoiceId`); StudentInvoice (`source.subjectId`, `replacesInvoiceId`, `splitFromInvoiceId`); Payment (`allocations[].invoiceId`); StudentAccountTransaction (`invoiceId`); StudentServiceRequest (`related.subjectId`); StudentServiceCost (`invoiceId`) |
| [PaymentModel](Payment/README.md) | Payment (`refundOfPaymentId`); StudentAccountTransaction (`paymentId`) |
| [StudentAccountTransactionModel](StudentAccountTransaction/README.md) | StudentAccountTransaction (`reversesTransactionId`) |
| [FinancialPolicyVersionModel](FinancialPolicyVersion/README.md) | StudentTermRegistration (`financialCheck.financialPolicyVersionId`); StudentInvoice (`financialPolicyVersionId`); FinancialPolicyVersion (`previousVersionId`); StudentCostSharingAccount (`financialPolicyVersionId`); StudentServiceCost (`financialPolicyVersionId`); CertificateDecision (`financialPolicyVersionId`) |
| [StudentServiceCostModel](StudentServiceCost/README.md) | StudentInvoice (`source.subjectId`); StudentAccountTransaction (`serviceCostId`); StudentAllowancePayment (`serviceCostId`) |
| [StudentCostSharingAccountModel](StudentCostSharingAccount/README.md) | Payment (`costSharingAccountId`, `allocations[].costSharingAccountId`); StudentAccountTransaction (`costSharingAccountId`); StudentServiceCost (`costSharingAccountId`) |
| [StudentServiceChoiceModel](StudentServiceChoice/README.md) | StudentServiceCost (`source.subjectId`); StudentAllowancePayment (`serviceChoiceId`) |
| [SponsorModel](Sponsor/README.md) | StudentInvoice (`sponsorId`); Payment (`sponsorId`); StudentAccountTransaction (`sponsorId`); StudentSponsorship (`sponsorId`) |
| [StudentSponsorshipModel](StudentSponsorship/README.md) | StudentInvoice (`discounts[].sponsorshipId`) |
| [HousingRoomModel](HousingRoom/README.md) | HousingAllocation (`roomId`) |
| [HousingApplicationModel](HousingApplication/README.md) | HousingApplication (`previousApplicationId`); HousingAllocation (`housingApplicationId`) |
| [HousingAllocationModel](HousingAllocation/README.md) | StudentHold (`source.subjectId`); StudentInvoice (`source.subjectId`); HousingAllocation (`previousAllocationId`); StudentServiceRequest (`related.subjectId`); StudentServiceCost (`source.subjectId`) |
| [StudentServiceRequestModel](StudentServiceRequest/README.md) | StudentInvoice (`source.subjectId`); StudentServiceRequest (`previousRequestId`) |

## Ids without a `ref`

These ids name an item **inside** another record, so `populate` does not work on them. Load the parent record, then find the item by its `_id`. The model's README says which list to look in.

| Model | Fields |
| --- | --- |
| [WorkflowInstanceModel](WorkflowInstance/README.md) | `reviewContext.campaignWindowId`, `reviewContext.reviewGroupId` |
| [WorkflowTaskModel](WorkflowTask/README.md) | `reviewGroupId` |
| [ImportRowModel](ImportRow/README.md) | `result.records[].recordId` |
| [RegistrationExceptionRequestModel](RegistrationExceptionRequest/README.md) | `campaignWindowId` |
| [StudentPathwayChoiceModel](StudentPathwayChoice/README.md) | `rankedPreferences[].optionId`, `selectedOptionId` |
| [AdmissionApplicationModel](AdmissionApplication/README.md) | `campaignWindowId`, `decision.admittedChoiceId` |
| [InitialStudentRegistrationModel](InitialStudentRegistration/README.md) | `campaignWindowId` |
| [CourseOfferingModel](CourseOffering/README.md) | `curriculumRequirements[].requirementId` |
| [StudentClassGroupModel](StudentClassGroup/README.md) | `studyPeriodId` |
| [StudentTermRegistrationModel](StudentTermRegistration/README.md) | `campaignWindowId` |
| [CourseSelectionRequestModel](CourseSelectionRequest/README.md) | `campaignWindowId`, `additions[].requirementId`, `removals[].requirementId`, `resultingLoad[].requirementId` |
| [StudentCourseRegistrationModel](StudentCourseRegistration/README.md) | `creditApplications[].requirementId` |
| [ClassSessionModel](ClassSession/README.md) | `teachingPlanUnitId` |
| [CourseTeachingPlanModel](CourseTeachingPlan/README.md) | `units[].learningOutcomeIds[]` |
| [CourseLearningMaterialModel](CourseLearningMaterial/README.md) | `teachingPlanUnitId` |
| [QuestionModel](Question/README.md) | `answerKey.correctOptionIds[]`, `answerKey.blankAnswers[].blankId`, `learningOutcomes[].learningOutcomeId` |
| [AssessmentModel](Assessment/README.md) | `schemeComponentId`, `teachingPlanUnitId` |
| [AssessmentAttemptModel](AssessmentAttempt/README.md) | `items[].slotId`, `items[].optionOrder[]` |
| [StudentAssessmentResponseModel](StudentAssessmentResponse/README.md) | `slotId`, `selectedOptionIds[]`, `blankValues[].blankId` |
| [AssessmentGradingRecordModel](AssessmentGradingRecord/README.md) | `slotId`, `rubricScores[].criterionId` |
| [CourseResultModel](CourseResult/README.md) | `componentScores[].componentId`, `gradeBandId`, `specialGradeId`, `creditApplications[].requirementId` |
| [GradeChangeRequestModel](GradeChangeRequest/README.md) | `proposedGrade.gradeBandId`, `proposedGrade.specialGradeId` |
| [StudentAcademicStandingModel](StudentAcademicStanding/README.md) | `recommendation.standingRuleId`, `progression.progressionRuleId` |
| [AcademicCreditRecognitionModel](AcademicCreditRecognition/README.md) | `lines[].requirementId` |
| [GraduationApplicationModel](GraduationApplication/README.md) | `audit.requirements[].requirementId` |
| [StudentInvoiceModel](StudentInvoice/README.md) | `lines[].feeItemId` |
| [StudentServiceCostModel](StudentServiceCost/README.md) | `feeItemId` |
| [HousingAllocationModel](HousingAllocation/README.md) | `bedId` |

## Models without a required `tenantId`

- **No `tenantId` at all:** [ProductModel](Product/README.md), [AcademicLevelModel](AcademicLevel/README.md), [ProgramTypeModel](ProgramType/README.md), [PlatformSessionModel](PlatformSession/README.md), [OrganizationModel](Organization/README.md), [PermissionCategoryModel](PermissionCategory/README.md), [PermissionModel](Permission/README.md), [PersonModel](Person/README.md), [StampModel](Stamp/README.md), [UserModel](User/README.md), [TenantConnectionModel](TenantConnection/README.md).
- **`tenantId` is not required:** [AcademicYearModel](AcademicYear/README.md), [CohortModel](Cohort/README.md), [EnrollmentGroupTypeModel](EnrollmentGroupType/README.md), [ProgramModel](Program/README.md), [ProgramPathwayVersionModel](ProgramPathwayVersion/README.md), [ProgramPathwayModel](ProgramPathway/README.md), [PathwayChoiceWindowModel](PathwayChoiceWindow/README.md), [CurriculumVersionModel](CurriculumVersion/README.md), [GradingScaleVersionModel](GradingScaleVersion/README.md), [StudentProgramEnrollmentModel](StudentProgramEnrollment/README.md), [StudentProgramPlacementModel](StudentProgramPlacement/README.md), [StudentPathwayChoiceModel](StudentPathwayChoice/README.md), [ActiveSessionModel](ActiveSession/README.md), [AuditLogModel](Audit/README.md), [CMSContentModel](CMSContent/README.md), [DelegationModel](Delegation/README.md), [DocumentRevocationModel](DocumentRevocation/README.md), [LetterHeaderFooterVersionModel](LetterHeaderFooterVersion/README.md), [FormDefinitionModel](FormDefinition/README.md), [FormSubmissionModel](FormSubmission/README.md), [GroupModel](Group/README.md), [IPModel](IP/README.md), [ImportBatchModel](ImportBatch/README.md), [ImportRowModel](ImportRow/README.md), [ImportTargetModel](ImportTarget/README.md), [ImportTemplateModel](ImportTemplate/README.md), [IssuedDocumentModel](IssuedDocument/README.md), [NotificationModel](Notification/README.md), [OrganizationIntegrationModel](OrganizationIntegration/README.md), [OrganizationUnitModel](OrganizationUnit/README.md), [StaffAccessModel](StaffAccess/README.md), [StudentModel](Student/README.md), [TenantMembershipModel](TenantMembership/README.md), [UserPositionModel](UserPosition/README.md), [WorkflowDefinitionModel](WorkflowDefinition/README.md), [WorkflowInstanceModel](WorkflowInstance/README.md), [WorkflowTaskModel](WorkflowTask/README.md). The schema accepts a record without it, but the controllers should always set it. An empty value is normal only for built-in question types and platform-level audit events.
