const mongoose = require("mongoose");
const {
  multilingual,
  multilingualRequired,
  multilingualOptional,
} = require("../../utils/Language/multilingual");

const enrollmentGroupTypeSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
    },
    code: {
      type: String,
      trim: true,
      lowercase: true,
    },
    name: multilingualRequired, // fast-track, dual-degree, concurrent study etc.
    description: multilingualOptional,
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
  },
  { timestamps: true, optimisticConcurrency: true },
);

enrollmentGroupTypeSchema.index({ tenantId: 1, code: 1 }, { unique: true });
enrollmentGroupTypeSchema.index({
  tenantId: 1,
  status: 1,
  "name.en": 1,
});

const EnrollmentGroupTypeModel = mongoose.model(
  "EnrollmentGroupTypeModel",
  enrollmentGroupTypeSchema,
);
module.exports = EnrollmentGroupTypeModel;
