# Graph Report - LMS  (2026-12-29)

## Corpus Check
- 420 files · ~304,587 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 2049 nodes · 6848 edges · 119 communities (83 shown, 36 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 418 edges (avg confidence: 0.86)
- Token cost: 1,533,171 input · 0 output

## Community Hubs (Navigation)
- Document Issuance and Transcripts
- Users, People and Access
- Workflows and Registration Campaigns
- Package Dependencies
- Programs, Levels and Pathways
- Model Index and Schemas A
- Model Schemas B
- Course Results and Graduation
- Payments and Ledger Services
- Required Multilingual Fields
- Term Registration and Advising
- Students and Program Enrollment
- Calendar, Courses and Curriculum
- Timetables and Attendance
- Optional Multilingual Fields
- Sponsors and Cost Sharing Services
- Permissions, Groups and Sessions
- Course Offerings and Teaching
- Academic Policies and Grading
- Excel Import and Notifications
- Finance Controller
- Assessment Attempts and Results
- Multilingual Helper and Schemas
- Finance Model Schemas
- Exam Builder
- Monthly Services and Allowances
- Invoices and Student Ledger
- Finance Tests
- Admission and Initial Registration
- Certificates and Policy Versions
- Term Charges and Money Math
- Import Catalog and Design Tests
- Monthly Service Operations
- Batch 1-3 Schema Tests
- Organization, Tenancy and Audit
- Housing Allocation
- Question Marking
- Organization Unit Tree
- Student Holds and Billing
- Matching and Ordering Marking
- Assessment Versions and Pools
- Template Engine Explainer
- Exam Builder Tests
- Question Marking Tests
- Registration Financial Checks
- Financial Policy Change Service
- Course Registration and Seats
- Questions and Student Responses
- Fee and Debt Rules
- Finance Test Fixtures
- Matching and Ordering Tests
- Exam Randomization Design
- Question Versions and Types
- Credit Load and Standing Rules
- Question Types and Validation
- Payment Allocation
- LIMS Model Design Principles
- Express Server and Routes
- Product Controller
- Application Review Assignment
- Paper and Hybrid Exams
- Import Executor
- Paper Assessment Tests
- Fee Schedule Versions
- Cost Sharing Accounts
- Tenant Permission Middleware
- Credit Recognition and Import Identity
- Academic Terms and Calendars
- Attempt Deadlines and Delivery
- Certificate Debt Decisions
- Batch 4-8 Schema Tests
- Batch 9-13 Schema Tests
- Organization Controller
- Append-Only Records
- Sponsorship Coverage
- Student Service Requests
- Active Sessions
- IP Access Rules
- Answer Key Handling
- Academic Levels
- Assessment Result Schema
- Course Result Schema
- Attendance Record Schema
- NPM Scripts
- Academic Level Schema
- Academic Policy Version Schema
- Academic Term Schema
- Assessment Attempt Schema
- Assessment Grading Record Schema
- Course Learning Material Schema
- Ordering Partial Credit
- Document Issuance Request Schema
- Form Definition Schema
- Grade Report Submission Schema
- Graduation Application Schema
- Housing Allocation Schema
- Initial Student Registration Schema
- Organization Schema
- Organization Unit Schema
- Pathway Choice Window Schema
- Question Bank Schema
- Registration Campaign Schema
- Registration Exception Request Schema
- Sponsor Schema
- Stamp Schema
- Transcript Format Version Schema
- Workflow Definition Schema
- Ethiopian Date Package
- Cron Package
- PDF Package
- UUID Package
- Language Translation Helper
- Response Language Middleware
- Config README
- Media README
- Middlewares README
- Routes README
- Services README
- Utils README

## God Nodes (most connected - your core abstractions)
1. `mongoose` - 132 edges
2. `UserModel` - 123 edges
3. `StudentProgramEnrollmentModel` - 109 edges
4. `IssuedDocumentModel` - 82 edges
5. `OrganizationModel` - 79 edges
6. `OrganizationUnitModel` - 78 edges
7. `StudentModel` - 78 edges
8. `WorkflowInstanceModel` - 75 edges
9. `StudentInvoiceModel` - 69 edges
10. `CurriculumVersionModel` - 67 edges

## Surprising Connections (you probably didn't know these)
- `Answer Method and Grading Mode` --conceptually_related_to--> `AssessmentModel`  [INFERRED]
  server/models/Question/CONFUSING_FIELDS.md → server/models/Assessment/AssessmentModel.js
- `Registration Rules (advisor review)` --conceptually_related_to--> `CourseSelectionRequestModel`  [INFERRED]
  server/models/AcademicPolicyVersion/README.md → server/models/CourseSelectionRequest/CourseSelectionRequestModel.js
- `Government as a Sponsor` --references--> `FinancialPolicyVersionModel`  [INFERRED]
  server/models/Sponsor/CONFUSING_FIELDS.md → server/models/FinancialPolicyVersion/FinancialPolicyVersionModel.js
- `Graduation Rules and Distinctions` --conceptually_related_to--> `GraduationApplicationModel`  [INFERRED]
  server/models/AcademicPolicyVersion/README.md → server/models/GraduationApplication/GraduationApplicationModel.js
- `Financial Revision` --conceptually_related_to--> `StudentAccountTransactionModel`  [INFERRED]
  server/models/Student/README.md → server/models/StudentAccountTransaction/StudentAccountTransactionModel.js

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Template + Data + Engine = Rendered Page** — server_file_template, server_file_data_context, server_file_template_engine, server_file_render [EXTRACTED 1.00]
- **Admission Status, University Decision and Applicant Response** — server_models_admissionapplication_confusing_fields_application_status, server_models_admissionapplication_confusing_fields_decision_outcome, server_models_admissionapplication_confusing_fields_applicant_response [EXTRACTED 1.00]
- **Assessment, Version, Assignment, Attempt** — server_models_assessment_assessmentmodel_assessmentmodel, server_models_assessmentversion_assessmentversionmodel_assessmentversionmodel, server_models_studentassessmentassignment_studentassessmentassignmentmodel_studentassessmentassignmentmodel, server_models_assessmentattempt_assessmentattemptmodel_assessmentattemptmodel [EXTRACTED 1.00]
- **Answer marks to attempt result to course grade** — server_models_assessmentgradingrecord_assessmentgradingrecordmodel_assessmentgradingrecordmodel, server_models_assessmentresult_assessmentresultmodel_assessmentresultmodel, server_models_assessmentschemeversion_assessmentschemeversionmodel_assessmentschemeversionmodel, server_models_courseresult_courseresultmodel_courseresultmodel [EXTRACTED 1.00]
- **Timetable entry to class session to attendance record** — server_models_timetableentry_timetableentrymodel_timetableentrymodel, server_models_classsession_classsessionmodel_classsessionmodel, server_models_attendancerecord_attendancerecordmodel_attendancerecordmodel [EXTRACTED 1.00]
- **Records kept as history instead of overwritten** — server_models_assessmentgradingrecord_readme_append_only_mark_revisions, server_models_audit_readme_append_only_audit_log, server_models_certificatedecision_readme_write_once_certificate_decision, server_models_attendancerecord_readme_attendance_corrections_history, server_models_assessmentversion_readme_frozen_published_assessment_version [INFERRED 0.85]
- **Course, version, offering and workspace layers** — server_models_course_coursemodel_coursemodel, server_models_courseversion_courseversionmodel_courseversionmodel, server_models_courseoffering_courseofferingmodel_courseofferingmodel, server_models_elearningcourse_elearningcoursemodel_elearningcoursemodel [EXTRACTED 1.00]
- **Versioned records replaced rather than edited** — server_models_courseresult_readme_versioned_grade_corrections, server_models_courseteachingplan_readme_teaching_plan_versioning, server_models_curriculumversion_readme_student_tied_to_one_curriculum_version, server_models_courseversion_readme_current_version_pointer_course_currentversionid [INFERRED 0.85]
- **Official document request, record, PDF and revocation** — server_models_documentissuancerequest_documentissuancerequestmodel_documentissuancerequestmodel, server_models_issueddocument_issueddocumentmodel_issueddocumentmodel, server_models_issueddocumentrender_issueddocumentrendermodel_issueddocumentrendermodel, server_models_documentrevocation_documentrevocationmodel_documentrevocationmodel [INFERRED 0.95]
- **Immutable Versioned Configuration** — server_models_feescheduleversion_feescheduleversionmodel_feescheduleversionmodel, server_models_financialpolicyversion_financialpolicyversionmodel_financialpolicyversionmodel, server_models_formdefinition_formdefinitionmodel_formdefinitionmodel, server_models_gradingscaleversion_gradingscaleversionmodel_gradingscaleversionmodel [INFERRED 0.95]
- **Approval Followed by Separate Idempotent Application** — server_models_gradechangerequest_readme_grade_change_application, server_models_gradereportsubmission_readme_grade_sheet_application, server_models_graduationapplication_readme_degree_conferral [INFERRED 0.95]
- **Dormitory Placement Flow** — server_models_housingapplication_housingapplicationmodel_housingapplicationmodel, server_models_housingroom_housingroommodel_housingroommodel, server_models_housingallocation_housingallocationmodel_housingallocationmodel, server_models_housingallocation_readme_check_in_and_check_out [EXTRACTED 1.00]
- **Excel import pipeline** — server_models_importtarget_importtargetmodel_importtargetmodel, server_models_importtemplate_importtemplatemodel_importtemplatemodel, server_models_importbatch_importbatchmodel_importbatchmodel, server_models_importrow_importrowmodel_importrowmodel, server_models_importtarget_readme_importexecutorservice [EXTRACTED 1.00]
- **Records created by registration finalization** — server_models_initialstudentregistration_readme_registration_finalization_service, server_models_initialstudentregistration_initialstudentregistrationmodel_initialstudentregistrationmodel, server_models_student_studentmodel_studentmodel, server_models_studentidentifier_studentidentifiermodel_studentidentifiermodel, server_models_studentprogramenrollment_studentprogramenrollmentmodel_studentprogramenrollmentmodel, server_models_studentprogramplacement_studentprogramplacementmodel_studentprogramplacementmodel, server_models_tenantmembership_tenantmembershipmodel_tenantmembershipmodel [EXTRACTED 1.00]
- **Official document composition** — server_models_issueddocument_issueddocumentmodel_issueddocumentmodel, server_models_issueddocumentrender_issueddocumentrendermodel_issueddocumentrendermodel, server_models_letterheaderfooterversion_letterheaderfooterversionmodel_letterheaderfooterversionmodel, server_models_transcriptformatversion_transcriptformatversionmodel_transcriptformatversionmodel, server_models_stamp_stampmodel_stampmodel, server_models_documentissuancerequest_documentissuancerequestmodel_documentissuancerequestmodel [INFERRED 0.95]
- **Pathway Selection Flow** — server_models_programpathwayversion_programpathwayversionmodel_programpathwayversionmodel, server_models_programpathway_programpathwaymodel_programpathwaymodel, server_models_pathwaychoicewindow_pathwaychoicewindowmodel_pathwaychoicewindowmodel, server_models_studentpathwaychoice_studentpathwaychoicemodel_studentpathwaychoicemodel, server_models_studentprogramplacement_studentprogramplacementmodel_studentprogramplacementmodel [INFERRED 0.95]
- **Session Validity Checks** — server_models_platformsession_readme_derived_session_state, server_models_platformsession_confusing_fields_securityversion_session_invalidation, server_models_platformsession_confusing_fields_session_ttl_auto_delete, server_models_platformsession_confusing_fields_refresh_token_family [INFERRED 0.95]
- **Permission Granting Model** — server_models_permission_permissionmodel_permissionmodel, server_models_permissioncategory_permissioncategorymodel_permissioncategorymodel, server_models_group_groupmodel_groupmodel, server_models_staffaccess_staffaccessmodel_staffaccessmodel, server_models_delegation_delegationmodel_delegationmodel [INFERRED 0.85]
- **Pathway Choice to Placement Flow** — server_models_programpathwayversion_programpathwayversionmodel_programpathwayversionmodel, server_models_programpathway_programpathwaymodel_programpathwaymodel, server_models_pathwaychoicewindow_pathwaychoicewindowmodel_pathwaychoicewindowmodel, server_models_studentpathwaychoice_studentpathwaychoicemodel_studentpathwaychoicemodel, server_models_studentprogramplacement_studentprogramplacementmodel_studentprogramplacementmodel [EXTRACTED 1.00]
- **Immutable Academic History** — server_models_readme_exact_version_pinning, server_models_readme_document_snapshots, server_models_question_confusing_fields_question_version_family, server_models_stamp_confusing_fields_issued_papers_keep_their_stamp, server_models_programpathwayversion_readme_decision_point_rule_set [INFERRED 0.85]
- **Staff Authorization Layers** — server_models_staffaccess_confusing_fields_effective_permission_formula, server_models_staffaccess_readme_unit_scoped_staff_grant, server_models_readme_position_based_delegation, server_models_readme_super_admin_authority [INFERRED 0.85]
- **Student finance posting flow** — server_models_studentinvoice_studentinvoicemodel_studentinvoicemodel, server_models_payment_paymentmodel_paymentmodel, server_models_studentaccounttransaction_studentaccounttransactionmodel_studentaccounttransactionmodel, server_models_studentcostsharingaccount_studentcostsharingaccountmodel_studentcostsharingaccountmodel, server_models_studentservicecost_studentservicecostmodel_studentservicecostmodel, server_models_studentallowancepayment_studentallowancepaymentmodel_studentallowancepaymentmodel [INFERRED 0.95]
- **Correct by adding, never editing** — server_models_studentaccounttransaction_readme_append_only_student_ledger, server_models_studentaccounttransaction_readme_reversal_line_correction, server_models_studentinvoice_readme_issued_invoice_immutability, server_models_studentinvoice_confusing_fields_late_fee_as_new_invoice [INFERRED 0.85]
- **Student assessment delivery flow** — server_models_studentcourseregistration_studentcourseregistrationmodel_studentcourseregistrationmodel, server_models_studentassessmentassignment_studentassessmentassignmentmodel_studentassessmentassignmentmodel, server_models_assessmentattempt_assessmentattemptmodel_assessmentattemptmodel, server_models_studentassessmentresponse_studentassessmentresponsemodel_studentassessmentresponsemodel, server_models_assessmentgradingrecord_assessmentgradingrecordmodel_assessmentgradingrecordmodel [INFERRED 0.95]
- **Student Program Progression Records** — server_models_studentprogramenrollment_studentprogramenrollmentmodel_studentprogramenrollmentmodel, server_models_studentprogramplacement_studentprogramplacementmodel_studentprogramplacementmodel, server_models_studenttermregistration_studenttermregistrationmodel_studenttermregistrationmodel, server_models_studentprogramenrollment_confusing_fields_enrollment_vs_placement_vs_term_registration [EXTRACTED 1.00]
- **Tenant Access Layers** — server_models_tenantmembership_tenantmembershipmodel_tenantmembershipmodel, server_models_staffaccess_staffaccessmodel_staffaccessmodel, server_models_userposition_userpositionmodel_userpositionmodel [EXTRACTED 1.00]
- **Monthly Meal Cash Flow** — server_models_studentservicechoice_studentservicechoicemodel_studentservicechoicemodel, server_models_studentservicecost_studentservicecostmodel_studentservicecostmodel, server_models_studentallowancepayment_studentallowancepaymentmodel_studentallowancepaymentmodel, server_models_studentservicecost_confusing_fields_period_key [INFERRED 0.95]
- **Published versions stay immutable while records pin exact versions** — server_models_designs_batch_01_academic_foundation_course_version_immutability, server_models_designs_batch_02_academic_policies_academic_policy_pinning, server_models_designs_batch_03_registration_campaigns_versioned_dynamic_forms, server_models_workflowdefinition_readme_versioned_approval_route, server_models_transcriptformatversion_readme_transcript_layout_version_immutability, server_models_designs_batch_06_term_registration_and_add_drop_credit_limit_snapshot [INFERRED 0.85]
- **Campaign review routing from window to task decision** — server_models_designs_batch_03_registration_campaigns_campaign_windows, server_models_designs_batch_03_registration_campaigns_embedded_review_groups, server_models_designs_batch_03_controller_contracts_dispatch_registration_review, server_models_workflowinstance_readme_campaign_review_context, server_models_workflowtask_confusing_fields_office_inbox, server_models_designs_batch_03_controller_contracts_atomic_review_task_claim [INFERRED 0.95]
- **Term registration, selection, enrollment and slip** — server_models_studenttermregistration_studenttermregistrationmodel_studenttermregistrationmodel, server_models_courseselectionrequest_courseselectionrequestmodel_courseselectionrequestmodel, server_models_studentcourseregistration_studentcourseregistrationmodel_studentcourseregistrationmodel, server_models_designs_batch_06_term_registration_and_add_drop_registration_slip, server_models_designs_batch_06_term_registration_and_add_drop_full_resulting_load_check, server_models_designs_batch_05_course_delivery_and_advising_pinned_advisor_during_review [EXTRACTED 1.00]
- **Assessment to Course Grade Pipeline** — server_models_designs_batch_08b_question_banks_and_assessments_audience_resolution, server_models_designs_batch_08c_attempts_grading_and_results_pinned_attempt, server_models_designs_batch_08c_attempts_grading_and_results_submission_locking, server_models_designs_batch_08c_attempts_grading_and_results_provisional_and_final_results, server_models_designs_batch_08c_attempts_grading_and_results_versioned_course_grade, server_models_designs_batch_09_grade_submission_and_appeals_grade_sheet_approval [INFERRED 0.95]
- **Graduation, Debt and Document Clearance** — server_models_designs_batch_10_standing_credits_and_graduation_degree_audit_and_conferral, server_models_designs_batch_10_standing_credits_and_graduation_service_holds, server_models_designs_batch_14_financial_policies_and_cost_sharing_payable_and_cost_sharing_debt, server_models_designs_batch_14_financial_policies_and_cost_sharing_certificate_debt_rules, server_models_designs_batch_11_transcripts_and_document_issuance_document_issuance_flow [INFERRED 0.85]
- **Never Edit, Add a New Version Pattern** — server_models_designs_batch_08b_question_banks_and_assessments_question_revisions, server_models_designs_batch_08c_attempts_grading_and_results_grading_revision_history, server_models_designs_batch_08c_attempts_grading_and_results_versioned_course_grade, server_models_designs_batch_12_fees_and_payments_append_only_ledger, server_models_designs_batch_11_transcripts_and_document_issuance_render_history, server_models_tasks_registration_and_enrollment_shared_dynamic_forms [INFERRED 0.85]

## Communities (119 total, 36 thin omitted)

### Community 0 - "Document Issuance and Transcripts"
Cohesion: 0.08
Nodes (47): Batch 11: Transcript Formats, Document Requests and Render History, Document Issuance Flow, Render History and Reprints, Cohort-based Transcript Format, Typed Transcript Snapshot, DocumentIssuanceRequestModel: fields that might confuse you, DocumentIssuanceRequestModel, DocumentIssuanceRequestModel README (+39 more)

### Community 1 - "Users, People and Access"
Cohesion: 0.09
Nodes (48): ActiveSessionModel, DelegationModel: fields that might confuse you, DelegationModel, DelegationModel README, Teaching Roles and Permissions, ImportRowModel: fields that might confuse you, Invalid versus failed rows, ImportRowModel (+40 more)

### Community 2 - "Workflows and Registration Campaigns"
Cohesion: 0.11
Nodes (56): Batch 3 Future Controller and Service Implementation Plan, Atomic Review Task Claim, Awaiting Assignment Backlog, Dispatch Registration Review, Form Operations, Runtime Reviewer Resolution, Batch 3 Design: Registration Campaigns, Dynamic Forms and Review Groups, Campaign Publication Approval (+48 more)

### Community 3 - "Package Dependencies"
Cohesion: 0.06
Nodes (49): axios, bcryptjs, cheerio, cookie-parser, cors, date-fns, esbuild, fontkit (+41 more)

### Community 4 - "Programs, Levels and Pathways"
Cohesion: 0.11
Nodes (46): AcademicLevelModel, Planned placement, Model relationship map, Academic structure, policies and campaigns, Models without tenantId, PathwayChoiceWindowModel Confusing Fields, Enrollment-Level Exclusions, Stable Option Identity (+38 more)

### Community 5 - "Model Index and Schemas A"
Cohesion: 0.04
Nodes (32): activeSessionSchema, mongoose, delegationSchema, mongoose, formSubmissionSchema, mongoose, importRowSchema, mongoose (+24 more)

### Community 6 - "Model Schemas B"
Cohesion: 0.04
Nodes (31): mongoose, auditLogSchema, mongoose, courseOfferingSchema, mongoose, documentRevocationSchema, mongoose, importBatchSchema (+23 more)

### Community 7 - "Course Results and Graduation"
Cohesion: 0.10
Nodes (37): AcademicCreditRecognitionModel, CourseResultModel: fields that might confuse you, CourseResultModel, CourseResultModel README, CurriculumVersionModel README, Batch 9: Grade Report Submission and Grade Changes, Grade Change and Appeal, Grade Sheet Approval Flow (+29 more)

### Community 8 - "Payments and Ledger Services"
Cohesion: 0.15
Nodes (42): allocatePayment(), sponsorStatement(), conflict(), numberFor(), readAmount(), accountFor(), DEFAULT_RULE, mongoose (+34 more)

### Community 9 - "Required Multilingual Fields"
Cohesion: 0.04
Nodes (31): academicYearSchema, mongoose, assessmentSchema, mongoose, assessmentSchemeVersionSchema, mongoose, cohortSchema, mongoose (+23 more)

### Community 10 - "Term Registration and Advising"
Cohesion: 0.10
Nodes (34): CohortModel, CohortModel: fields that might confuse you, CohortModel README, CourseSelectionRequestModel: fields that might confuse you, CourseSelectionRequestModel, CourseSelectionRequestModel README, Batch 5 Design: Class Groups, Course Offerings, Teaching and Advising, Atomic Offering Capacity (+26 more)

### Community 11 - "Students and Program Enrollment"
Cohesion: 0.11
Nodes (40): Legacy Policy Pin Backfill, Idempotent Registration Finalization, EnrollmentGroupTypeModel: fields that might confuse you, EnrollmentGroupTypeModel, EnrollmentGroupTypeModel README, GroupModel Confusing Fields, Placement plan versus actual placement, Registration finalization service (+32 more)

### Community 12 - "Calendar, Courses and Curriculum"
Cohesion: 0.12
Nodes (27): AcademicTermModel, AcademicYearModel, CourseModel: fields that might confuse you, CourseModel, CourseModel README, CourseVersionModel: fields that might confuse you, CourseVersionModel, CourseVersionModel README (+19 more)

### Community 13 - "Timetables and Attendance"
Cohesion: 0.12
Nodes (38): AttendanceRecordModel, AttendanceRecordModel: fields that might confuse you, AttendanceRecordModel README, ClassSessionModel, ClassSessionModel: fields that might confuse you, Timetable pattern versus dated session, ClassSessionModel README, Batch 7 Design: Learning Spaces, Timetables, Class Sessions and Attendance (+30 more)

### Community 14 - "Optional Multilingual Fields"
Cohesion: 0.05
Nodes (29): academicCreditRecognitionSchema, mongoose, classSessionSchema, mongoose, courseSelectionRequestSchema, mongoose, gradeChangeRequestSchema, mongoose (+21 more)

### Community 15 - "Sponsors and Cost Sharing Services"
Cohesion: 0.16
Nodes (40): FinanceError, inTransaction(), invalid(), loadOwned(), lockStudent(), pick(), readChoice(), readDate() (+32 more)

### Community 16 - "Permissions, Groups and Sessions"
Cohesion: 0.11
Nodes (40): GroupModel, GroupModel README, Permission Bundle (Role), Group tenantId Not Required or Indexed, OrganizationIntegrationModel Confusing Fields, Outgoing Secret Reference vs Incoming API Key Hash, OrganizationIntegrationModel, OrganizationIntegrationModel README (+32 more)

### Community 17 - "Course Offerings and Teaching"
Cohesion: 0.12
Nodes (24): CourseLearningMaterialModel: fields that might confuse you, CourseLearningMaterialModel, CourseLearningMaterialModel README, CourseOfferingModel, CourseOfferingModel README, Why CourseOffering has one row per section, CourseTeachingPlanModel: fields that might confuse you, CourseTeachingPlanModel (+16 more)

### Community 18 - "Academic Policies and Grading"
Cohesion: 0.11
Nodes (35): AcademicPolicyVersionModel, Counted attempt selection, AssessmentSchemeVersionModel, AssessmentSchemeVersionModel: fields that might confuse you, Score aggregation: sum, average, best_n, AssessmentSchemeVersionModel README, Batch 2 Design: Academic Policies and Grading Scales, Academic Policy Pinning (+27 more)

### Community 19 - "Excel Import and Notifications"
Cohesion: 0.11
Nodes (32): Import Source Provenance, Paper Mark Entry, ImportBatchModel: fields that might confuse you, File checksum versus idempotency key, Import modes create, update, upsert, ImportBatchModel, ImportBatchModel README, Import batch lifecycle (+24 more)

### Community 20 - "Finance Controller"
Cohesion: 0.07
Nodes (37): addEntry(), cancelPolicyChange(), changeAllowance(), confirmPayment(), confirmRegistration(), createSponsor(), decideAgreement(), decideChoice() (+29 more)

### Community 21 - "Assessment Attempts and Results"
Cohesion: 0.13
Nodes (26): AssessmentModel, Assessment Confusing Fields, Assessment README, Marked vs Non-marked Contribution, AssessmentAttemptModel, AssessmentGradingRecordModel, AssessmentGradingRecordModel: fields that might confuse you, Three mark levels: answer, attempt, course (+18 more)

### Community 22 - "Multilingual Helper and Schemas"
Cohesion: 0.06
Nodes (23): admissionApplicationSchema, mongoose, cMSContentSchema, mongoose, courseTeachingPlanSchema, mongoose, curriculumVersionSchema, mongoose (+15 more)

### Community 23 - "Finance Model Schemas"
Cohesion: 0.07
Nodes (22): feeScheduleVersionSchema, mongoose, debtRule, financialPolicyVersionSchema, mongoose, percent, yesNo, mongoose (+14 more)

### Community 24 - "Exam Builder"
Cohesion: 0.15
Nodes (30): allocatedMarks(), allocationErrors(), allocationWarnings(), allowedTypes(), attemptSections(), buildAttemptItems(), byId(), canMark() (+22 more)

### Community 25 - "Monthly Services and Allowances"
Cohesion: 0.15
Nodes (27): Batch 14: Financial Policies and Cost Sharing, Addis Ababa University Cost-sharing Rules, Changing the Fee Program, Monthly Meals, Dormitory and Meal Cash, Financial Policy Resolution, FinancialPolicyVersionModel, StudentAllowancePaymentModel: fields that might confuse you, Failed versus returned transfer (+19 more)

### Community 26 - "Invoices and Student Ledger"
Cohesion: 0.18
Nodes (27): SponsorModel Confusing Fields, SponsorModel README, SponsorModel, StudentAccountTransactionModel: fields that might confuse you, Debit and credit direction, Discount versus waiver, Ledger versus invoices and payments, postedAt versus createdAt ordering (+19 more)

### Community 27 - "Finance Tests"
Cohesion: 0.09
Nodes (20): mongoose, seedFinancePermissions(), addCourse(), assert, call(), certificate(), confirm(), express (+12 more)

### Community 28 - "Admission and Initial Registration"
Cohesion: 0.16
Nodes (23): AdmissionApplicationModel, Batch 4 Design: Admission, Initial Registration and Registration Exceptions, Admission Decision and Offer Response, Copied Registration Steps, Identity Verification, Ranked Admission Choices, Review Assignment Retry State, REG-001 Student Registration and Enrollment (+15 more)

### Community 29 - "Certificates and Policy Versions"
Cohesion: 0.16
Nodes (23): checkTranscript(), checkTranscript(), createDocument(), currentCertificate(), debtsOf(), isAcademicallyEligible(), issueCertificate(), payableOf() (+15 more)

### Community 30 - "Term Charges and Money Math"
Cohesion: 0.17
Nodes (22): alreadyUsed(), coverageOf(), coversTerm(), includes(), alreadyCharged(), bySource(), coverageText(), fingerprint() (+14 more)

### Community 31 - "Import Catalog and Design Tests"
Cohesion: 0.12
Nodes (15): getPublishedTemplateCatalog(), listPublishedTargets(), normalizedLabel(), suggestMappings(), validateMappings(), executeImportBatch(), normalize(), assert (+7 more)

### Community 32 - "Monthly Service Operations"
Cohesion: 0.22
Nodes (22): audit(), ruleFor(), split(), choiceInForce(), days(), dayStart(), decideChoice(), earliest() (+14 more)

### Community 33 - "Batch 1-3 Schema Tests"
Cohesion: 0.10
Nodes (14): assert, batchModels, mongoose, name, { test }, assert, mongoose, name (+6 more)

### Community 34 - "Organization, Tenancy and Audit"
Cohesion: 0.19
Nodes (17): AuditLogModel, AuditLogModel: fields that might confuse you, AuditLogModel README, Common Controller Rules, OrganizationModel: fields that might confuse you, Organization is the tenant, Organization versus organization unit, OrganizationModel (+9 more)

### Community 35 - "Housing Allocation"
Cohesion: 0.18
Nodes (20): Batch 13: Housing and Student Services, Bed Allocation from Reservation to Check-out, General Student Service Requests, HousingAllocationModel Confusing Fields, HousingAllocationModel, HousingAllocationModel README, Check-in and Check-out, Overlapping Bed Period Check (+12 more)

### Community 36 - "Question Marking"
Cohesion: 0.15
Nodes (16): asNumber(), blankErrors(), blanksScore(), booleanScore(), fileErrors(), isAccepted(), isAllowedType(), isClose() (+8 more)

### Community 37 - "Organization Unit Tree"
Cohesion: 0.28
Nodes (16): CMSContentModel, CMSContentModel: fields that might confuse you, CMSContentModel README, OrganizationUnitModel Confusing Fields, Campus as an Organization Unit, Tenant-Wide Unique Unit Names, OrganizationUnitModel, OrganizationUnitModel README (+8 more)

### Community 38 - "Student Holds and Billing"
Cohesion: 0.18
Nodes (15): Idempotent Submission and Response Locking, Batch 12: Fees, Invoices, Payments and Student Accounts, Applicant Billing by Person, Overdue Invoices, Late Fees and Financial Holds, StudentHoldModel: fields that might confuse you, Active hold can be out of date, All-program hold lookup, holdType blocks nothing (+7 more)

### Community 39 - "Matching and Ordering Marking"
Cohesion: 0.22
Nodes (18): Matching Question, Ordering by Choice Question, CHECKS, correctNeighbours(), hasRepeats(), ids(), isFullOrder(), lineErrors() (+10 more)

### Community 40 - "Assessment Versions and Pools"
Cohesion: 0.21
Nodes (10): Active Does Not Mean Open, AssessmentVersionModel, AssessmentVersionModel: fields that might confuse you, Assessment timing windows, Exam randomization: mixing versus pools, QuestionBankModel Confusing Fields, Access Goes to a Position, QuestionBankModel (+2 more)

### Community 41 - "Template Engine Explainer"
Cohesion: 0.15
Nodes (13): What is a Template? - A Living Explainer, Component Templates (React JSX), Data / Context, EJS, esc(), HTML Escaping, evalExpr(), miniEJS() (+5 more)

### Community 42 - "Exam Builder Tests"
Cohesion: 0.23
Nodes (16): assert, drawnIds(), exam(), fixed(), ids(), LEVELS, mongoose, newId() (+8 more)

### Community 43 - "Question Marking Tests"
Cohesion: 0.16
Nodes (15): assert, blanks, choice(), entries(), gaps(), mongoose, newId(), numerical() (+7 more)

### Community 44 - "Registration Financial Checks"
Cohesion: 0.25
Nodes (15): checkEligibility(), sameId(), usesCostSharing(), debtPolicyOf(), answer(), checkEligibility(), checkPast(), confirm() (+7 more)

### Community 45 - "Financial Policy Change Service"
Cohesion: 0.28
Nodes (14): listPolicyChanges(), isId(), mongoose, notFound(), readId(), cancelChange(), changeOf(), checkChange() (+6 more)

### Community 46 - "Course Registration and Seats"
Cohesion: 0.23
Nodes (14): CourseOfferingModel: fields that might confuse you, Term Registration Charges and Financial Check, StudentCourseRegistrationModel: fields that might confuse you, Class roster filter, Course attempt versus exam attempt, Dropped versus withdrawn, Registration belongs to student, not enrollment, requirementId embedded curriculum item (+6 more)

### Community 47 - "Questions and Student Responses"
Cohesion: 0.29
Nodes (13): Matching and Ordering Questions Plan, QuestionModel, StudentAssessmentResponseModel: fields that might confuse you, Paper answer placeholder response, responseShape answer field mapping, saveSequence stale-save protection, slotId pool lookup, Unanswered versus false or zero (+5 more)

### Community 48 - "Fee and Debt Rules"
Cohesion: 0.21
Nodes (15): FeeScheduleVersionModel README, Fee Items and Charge Basis, Installment Plan, Late Fee and Refund Rules, FinancialPolicyVersionModel Confusing Fields, FinancialPolicyVersionModel README, Certificate Debt Rules, Charge Treatment (pay now, cost sharing, government funded) (+7 more)

### Community 49 - "Finance Test Fixtures"
Cohesion: 0.21
Nodes (15): addSponsor(), addStaff(), addStudent(), addTerm(), approveAgreement(), day(), graduate(), inDays() (+7 more)

### Community 50 - "Matching and Ordering Tests"
Cohesion: 0.22
Nodes (14): answers, assert, entries(), left, lines, matching(), mongoose, newId() (+6 more)

### Community 51 - "Exam Randomization Design"
Cohesion: 0.19
Nodes (10): Batch 8B: Question Banks, Assessment Definition and Publication, Immutable Question Revisions, Manual Grading Queue (query, not a model), Exam Randomization Plan, Exam Sections, Pool by Difficulty Allocation, Pools Fixed at Publishing, EL-001: E-learning and Online Assessment (+2 more)

### Community 52 - "Question Versions and Types"
Cohesion: 0.21
Nodes (9): QuestionModel Confusing Fields, Answer Method and Grading Mode, Option Shuffling Settings, QuestionModel README, Automatic Question Marking, Partial Credit and Negative Marks, Question Types, Reference Answer (+1 more)

### Community 53 - "Credit Load and Standing Rules"
Cohesion: 0.18
Nodes (13): AcademicPolicyVersion Confusing Fields, Empty Scope Lists Mean Everyone, First Matching Standing Rule Wins, Student's Pinned Policy Version, Course Repeat Handling, AcademicPolicyVersion README, Credit Load Rules, GPA Rules (+5 more)

### Community 54 - "Question Types and Validation"
Cohesion: 0.23
Nodes (9): assessmentVersionSchema, mongoose, releaseRule, Question Types, mongoose, questionSchema, Extensible Question Types with Approved Adapters, QUESTION_TYPES (+1 more)

### Community 55 - "Payment Allocation"
Cohesion: 0.45
Nodes (13): PaymentModel Confusing Fields, Bulk Sponsor Payment, Cost-Sharing Debt Repayment, Current Flag for Reference Reuse, Decimal128 Money, Refund vs Reversal, Unallocated Payment Credit, PaymentModel (+5 more)

### Community 56 - "LIMS Model Design Principles"
Cohesion: 0.17
Nodes (11): LIMS Model Design, Balanced Review Assignment, Issued Document Verification, Person Tenant Visibility, Position-based Delegation, Selective Device Logout, Tenant Isolation, RegistrationCampaignModel Confusing Fields (+3 more)

### Community 57 - "Express Server and Routes"
Cohesion: 0.20
Nodes (9): dotenv, express, dotenv@^17.2.1, express@^5.1.0, express, router, app, express (+1 more)

### Community 58 - "Product Controller"
Cohesion: 0.29
Nodes (11): allowedFields, createProduct(), deleteProduct(), escapeRegex(), getProduct(), handleError(), listProducts(), mongoose (+3 more)

### Community 59 - "Application Review Assignment"
Cohesion: 0.17
Nodes (12): Controllers README, Authorized Atomic Task Claiming, Transactional Idempotent Team Assignment, Saved Schema Contracts (Batches 1-3), AdmissionApplication Confusing Fields, Applicant Response, Application Status, Decision Outcome (university) (+4 more)

### Community 60 - "Paper and Hybrid Exams"
Cohesion: 0.38
Nodes (10): Paper and Hybrid Assessments Plan, Answer Method (system or paper), Hybrid Exam, fullPaperErrors(), hybridErrors(), isInstructions(), paperItemErrors(), paperItems() (+2 more)

### Community 61 - "Import Executor"
Cohesion: 0.41
Nodes (11): addRecord(), executeStaff(), executeStudentIdentifiers(), executeStudents(), handlers, modelName(), mongoose, personData() (+3 more)

### Community 62 - "Paper Assessment Tests"
Cohesion: 0.25
Nodes (10): assert, hybridExam(), make(), mongoose, newId(), onlineItem, onPaper(), paperExam() (+2 more)

### Community 63 - "Fee Schedule Versions"
Cohesion: 0.31
Nodes (3): FeeScheduleVersionModel: fields that might confuse you, notNegative (utils/notNegative.js), FeeScheduleVersionModel

### Community 64 - "Cost Sharing Accounts"
Cohesion: 0.38
Nodes (10): Separate balances per account, StudentCostSharingAccountModel: fields that might confuse you, Cost-sharing debt kept off the ordinary account, Cost-sharing dueAt blocks nothing, Service cost is not the debt, StudentCostSharingAccountModel README, Cost-sharing account lifecycle, Cost-sharing agreement (+2 more)

### Community 65 - "Tenant Permission Middleware"
Cohesion: 0.33
Nodes (7): inForce(), loadPermissions(), requirePermission(), { StatusCodes }, tenantContext(), express, router

### Community 66 - "Credit Recognition and Import Identity"
Cohesion: 0.25
Nodes (8): AcademicCreditRecognition Confusing Fields, Recognition Types, AcademicCreditRecognition README, Credit Recognition Lines, Import Identity (sourceSystem + externalId), Tenant Scoping (tenantId from session), AcademicYear README, Sign-in Middleware (req.user)

### Community 67 - "Academic Terms and Calendars"
Cohesion: 0.25
Nodes (8): AcademicTerm Confusing Fields, Calendar Events Do Not Open Registration, AcademicTerm README, Term Calendar Events, Regular and Extra Terms, AcademicYear Confusing Fields, Multiple Calendars (calendarCode), Exclusive endDate

### Community 68 - "Attempt Deadlines and Delivery"
Cohesion: 0.31
Nodes (9): AssessmentAttempt Confusing Fields, Attempt Deadline vs Due Date, Frozen Attempt Paper (items), AssessmentAttempt README, Building Items Once with buildAttemptItems, Online, Paper and Hybrid Delivery, Effective Attempt Rules, Submission Key (+1 more)

### Community 69 - "Certificate Debt Decisions"
Cohesion: 0.36
Nodes (6): CertificateDecisionModel, CertificateDecisionModel: fields that might confuse you, CertificateDecisionModel README, Certificate and Transcript Debt Rules, Payable Debt versus Cost-sharing Debt, Higher Education Cost-Sharing Regulation No. 154/2008

### Community 70 - "Batch 4-8 Schema Tests"
Cohesion: 0.25
Nodes (7): assert, batchModels, mongoose, name, newId(), refused(), { test }

### Community 71 - "Batch 9-13 Schema Tests"
Cohesion: 0.25
Nodes (7): assert, batchModels, feeErrors(), mongoose, name, newId(), { test }

### Community 72 - "Organization Controller"
Cohesion: 0.29
Nodes (7): http-status-codes, createOrganiization(), isValidString(), LANGUAGES, mongoose, { StatusCodes }, http-status-codes@^2.3.0

### Community 73 - "Append-Only Records"
Cohesion: 0.32
Nodes (5): certificateDecisionSchema, mongoose, mongoose, studentAccountTransactionSchema, appendOnly()

### Community 74 - "Sponsorship Coverage"
Cohesion: 0.39
Nodes (6): Payment Confirmation and Allocation, Sponsor Bill Split, StudentSponsorship Confusing Fields, StudentSponsorship README, Sponsor Coverage Percent, StudentSponsorshipModel

### Community 75 - "Student Service Requests"
Cohesion: 0.43
Nodes (7): Polymorphic subject references, StudentServiceRequest Confusing Fields, Requested vs Approved Dates, Service Request Scope Boundary, StudentServiceRequest README, Student and Staff Message Visibility, StudentServiceRequestModel

### Community 76 - "Active Sessions"
Cohesion: 0.33
Nodes (6): ActiveSession Confusing Fields, Student/Staff Portal Separation, Tenant Fixed at Sign-in, ActiveSession README, Session Revocation on Access Loss, Session Validity Check

### Community 77 - "IP Access Rules"
Cohesion: 0.67
Nodes (5): IPModel: fields that might confuse you, IPModel, IPModel README, IP allow or deny rule, IP request middleware lookup

### Community 78 - "Answer Key Handling"
Cohesion: 0.53
Nodes (6): markAnswer(), marksFor(), publishErrors(), requireAnswerKey(), markAnswer(), publishErrors()

### Community 79 - "Academic Levels"
Cohesion: 0.40
Nodes (5): AcademicLevel Confusing Fields, Academic Level vs Year of Study, Platform-wide Level List (no tenantId), AcademicLevel README, Term Number vs Study Year

### Community 80 - "Assessment Result Schema"
Cohesion: 0.40
Nodes (3): assessmentResultSchema, mongoose, resultStatuses

### Community 82 - "Attendance Record Schema"
Cohesion: 0.50
Nodes (3): attendanceRecordSchema, attendanceStatuses, mongoose

### Community 83 - "NPM Scripts"
Cohesion: 0.50
Nodes (4): scripts, build, start, test

## Knowledge Gaps
- **30 isolated node(s):** `Media README`, `Config README`, `Middlewares README`, `MongoDB Replica Set Requirement`, `Controllers README` (+25 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 413 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **36 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `mongoose` connect `Model Schemas B` to `Users, People and Access`, `Package Dependencies`, `Model Index and Schemas A`, `Payments and Ledger Services`, `Required Multilingual Fields`, `Optional Multilingual Fields`, `Permissions, Groups and Sessions`, `Finance Controller`, `Multilingual Helper and Schemas`, `Finance Model Schemas`, `Finance Tests`, `Term Charges and Money Math`, `Import Catalog and Design Tests`, `Batch 1-3 Schema Tests`, `Exam Builder Tests`, `Question Marking Tests`, `Financial Policy Change Service`, `Matching and Ordering Tests`, `Question Types and Validation`, `Express Server and Routes`, `Product Controller`, `Import Executor`, `Paper Assessment Tests`, `Batch 4-8 Schema Tests`, `Batch 9-13 Schema Tests`, `Organization Controller`, `Append-Only Records`, `Assessment Result Schema`, `Course Result Schema`, `Attendance Record Schema`, `Academic Level Schema`, `Academic Policy Version Schema`, `Academic Term Schema`, `Assessment Attempt Schema`, `Assessment Grading Record Schema`, `Course Learning Material Schema`, `Document Issuance Request Schema`, `Form Definition Schema`, `Grade Report Submission Schema`, `Graduation Application Schema`, `Housing Allocation Schema`, `Initial Student Registration Schema`, `Organization Schema`, `Organization Unit Schema`, `Pathway Choice Window Schema`, `Question Bank Schema`, `Registration Campaign Schema`, `Registration Exception Request Schema`, `Sponsor Schema`, `Stamp Schema`, `Transcript Format Version Schema`, `Workflow Definition Schema`?**
  _High betweenness centrality (0.255) - this node is a cross-community bridge._
- **What connects `Media README`, `Config README`, `Middlewares README` to the rest of the system?**
  _30 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Document Issuance and Transcripts` be split into smaller, more focused modules?**
  _Cohesion score 0.07688828584350972 - nodes in this community are weakly interconnected._
- **Why does `UserModel` connect `Users, People and Access` to `Document Issuance and Transcripts`, `Workflows and Registration Campaigns`, `Programs, Levels and Pathways`, `Model Index and Schemas A`, `Course Results and Graduation`, `Term Registration and Advising`, `Students and Program Enrollment`, `Calendar, Courses and Curriculum`, `Timetables and Attendance`, `Permissions, Groups and Sessions`, `Course Offerings and Teaching`, `Academic Policies and Grading`, `Excel Import and Notifications`, `Assessment Attempts and Results`, `Monthly Services and Allowances`, `Invoices and Student Ledger`, `Admission and Initial Registration`, `Organization, Tenancy and Audit`, `Housing Allocation`, `Organization Unit Tree`, `Student Holds and Billing`, `Assessment Versions and Pools`, `Course Registration and Seats`, `Questions and Student Responses`, `Payment Allocation`, `Cost Sharing Accounts`, `Certificate Debt Decisions`, `Sponsorship Coverage`, `Student Service Requests`, `Active Sessions`?**
  _High betweenness centrality (0.055) - this node is a cross-community bridge._
- **Should `Users, People and Access` be split into smaller, more focused modules?**
  _Cohesion score 0.08961748633879782 - nodes in this community are weakly interconnected._
- **Why does `StudentCourseRegistrationModel` connect `Course Registration and Seats` to `Document Issuance and Transcripts`, `Workflows and Registration Campaigns`, `Model Schemas B`, `Course Results and Graduation`, `Term Registration and Advising`, `Students and Program Enrollment`, `Calendar, Courses and Curriculum`, `Timetables and Attendance`, `Course Offerings and Teaching`, `Academic Policies and Grading`, `Assessment Attempts and Results`, `Invoices and Student Ledger`?**
  _High betweenness centrality (0.040) - this node is a cross-community bridge._
- **Should `Workflows and Registration Campaigns` be split into smaller, more focused modules?**
  _Cohesion score 0.10929281122150789 - nodes in this community are weakly interconnected._