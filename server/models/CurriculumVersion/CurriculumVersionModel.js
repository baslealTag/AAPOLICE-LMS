const mongoose = require("mongoose");
const {
  multilingualRequired,
  multilingualOptional,
} = require("../../utils/Language/multilingual");

const curriculumVersionSchema = new mongoose.Schema(
  {
    // amount of courses the student must take untill he graduate
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
    },
    programId: { type: mongoose.Schema.Types.ObjectId, ref: "ProgramModel" },
    code: { type: String, trim: true, lowercase: true }, // mech_regular_2026, mech_evening_2026, etc. It's commonly known as the curriculum code or curriculum number.
    seriesCode: { type: String, trim: true, lowercase: true }, // mech_regular, mech_evening, etc. It's commonly known as the curriculum series code or curriculum series number.
    name: multilingualRequired,
    description: multilingualOptional,
    version: { type: Number, default: 1 },
    academicLevelIds: {
      type: [
        { type: mongoose.Schema.Types.ObjectId, ref: "AcademicLevelModel" },
      ],
      default: [],
    },
    studyModeIds: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: "StudyModeModel" }],
      default: [],
    },
    regularTermsPerStudyYear: Number,
    studyPeriods: {
      type: [
        new mongoose.Schema({
          name: multilingualRequired,
          studyYear: Number,
          termNumber: Number,
          isRegular: { type: String, enum: ["yes", "no"], default: "yes" },
          sequence: Number,
        }),
      ],
      default: [],
    },
    requirements: {
      type: [
        new mongoose.Schema({
          courseVersionId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "CourseVersionModel",
          },
          // Local credit hours awarded by this receiving curriculum.
          credits: Number,
          // Both categories are mandatory; this classifies their academic purpose.
          courseCategory: {
            type: String,
            enum: ["major_compulsory", "supporting_common"],
          },
          academicLevelId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "AcademicLevelModel",
          },
          // Every listed course must be passed before enrollment.
          prerequisites: {
            type: [
              new mongoose.Schema(
                {
                  courseId: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "CourseModel",
                  },
                  acceptedCourseVersionIds: {
                    type: [
                      {
                        type: mongoose.Schema.Types.ObjectId,
                        ref: "CourseVersionModel",
                      },
                    ],
                    default: [],
                  },
                },
                { _id: false },
              ),
            ],
            default: [],
          },
          corequisiteCourseIds: {
            type: [
              { type: mongoose.Schema.Types.ObjectId, ref: "CourseModel" },
            ],
            default: [],
          },
        }),
      ],
      default: [],
    }, // validity before every pre things
    completionRequirements: {
      type: new mongoose.Schema(
        {
          minimumCredits: Number,
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    validFrom: Date,
    validUntil: Date,
    previousVersionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CurriculumVersionModel",
    },
    // Controller values: draft, active, retired.
    status: {
      type: String,
      enum: ["draft", "active", "retired"],
      default: "draft",
    },
    publishedAt: Date,
    sourceSystem: { type: String, trim: true },
    externalId: { type: String, trim: true },
    importBatchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ImportBatchModel",
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "UserModel" },
  },
  { timestamps: true, optimisticConcurrency: true },
);

curriculumVersionSchema.index(
  { tenantId: 1, programId: 1, code: 1 },
  { unique: true },
);
curriculumVersionSchema.index(
  { tenantId: 1, programId: 1, seriesCode: 1, version: 1 },
  { unique: true },
);
curriculumVersionSchema.index({
  tenantId: 1,
  programId: 1,
  status: 1,
  validFrom: -1,
});
curriculumVersionSchema.index({
  tenantId: 1,
  programId: 1,
  studyModeIds: 1,
  status: 1,
});
curriculumVersionSchema.index({
  tenantId: 1,
  "requirements.courseVersionId": 1,
});
curriculumVersionSchema.index(
  { tenantId: 1, sourceSystem: 1, externalId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      sourceSystem: { $type: "string" },
      externalId: { $type: "string" },
    },
  },
);

const CurriculumVersionModel = mongoose.model(
  "CurriculumVersionModel",
  curriculumVersionSchema,
);

module.exports = CurriculumVersionModel;

// EXAMPLE DOCUMENT

// {
//   tenantId: universityId,
//   programId: engineeringProgramId,
//   code: "2026",
//   seriesCode: "engineering_regular",
//   name: {
//     en: "Bachelor of Engineering Curriculum 2026",
//     am: "የኢንጂነሪንግ የትምህርት እቅድ 2026"
//   },
//   version: 1,
//   regularTermsPerStudyYear: 2,
//   validFrom: "2026-09-01",
//   validUntil: null,
//   status: "draft"
// }
