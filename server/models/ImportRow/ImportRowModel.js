const mongoose = require("mongoose");

const importRowSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
    },
    batchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ImportBatchModel",
    },
    rowNumber: {
      type: Number,
      default: 1,
    },
    normalizedData: {
      type: mongoose.Schema.Types.Mixed,
    },

    // Controller values: create, update, skip, review.
    //     values: {
    //   course_code: "meng201",
    //   course_title_en: "Engineering Mechanics: Dynamics",
    //   organization_unit_path: "College of Engineering / Mechanical",
    //   contact_hours_lecture: 3,
    //   course_external_id: "LEG-SIS-MENG201",
    // }, store bson type data
    action: {
      type: String,
      default: "create",
    },
    // Controller values: pending, valid, invalid, processing, succeeded, failed, skipped.
    status: {
      type: String,
      enum: [
        "pending",
        "valid",
        "invalid",
        "processing",
        "succeeded",
        "failed",
        "skipped",
      ],
      default: "pending",
    },
    validationErrors: {
      type: [
        new mongoose.Schema(
          {
            field: {
              type: String,
              trim: true,
            },
            code: {
              type: String,
              trim: true,
            },
            message: {
              type: String,
              trim: true,
            },
          },
          { _id: false },
        ),
      ],
      default: [],
    },
    result: {
      records: {
        type: [
          new mongoose.Schema(
            {
              model: { type: String, trim: true },
              recordId: { type: mongoose.Schema.Types.ObjectId },
              operation: {
                type: String,
                enum: ["created", "updated", "matched", "skipped"],
              },
            },
            { _id: false },
          ),
        ],
        default: [],
      },
      studentIdentifierId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "StudentIdentifierModel",
      },
      enrollmentGroupId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "StudentEnrollmentGroupModel",
      },
      programEnrollmentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "StudentProgramEnrollmentModel",
      },
      programPlacementId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "StudentProgramPlacementModel",
      },
      personId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "PersonModel",
      },
      studentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "StudentModel",
      },
      appointmentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "UserPositionModel",
      },
    },
    attempts: {
      type: Number,
      default: 0,
    },
    processedAt: Date,
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
  },
  { timestamps: true, optimisticConcurrency: true },
);

importRowSchema.index(
  {
    tenantId: 1,
    batchId: 1,
    rowNumber: 1,
  },
  {
    unique: true,
  },
);

importRowSchema.index({
  tenantId: 1,
  batchId: 1,
  status: 1,
});

const ImportRowModel = mongoose.model("ImportRowModel", importRowSchema);
module.exports = ImportRowModel;
