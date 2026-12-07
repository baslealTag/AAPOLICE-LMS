const mongoose = require("mongoose");
const { multilingualRequired } = require("../../utils/Language/multilingual");

const cohortSchema = new mongoose.Schema(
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
    name: multilingualRequired, // intake year, e.g., First Term 2023 intake, Second Term 2023 intake, etc.
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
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

cohortSchema.index({ tenantId: 1, code: 1 }, { unique: true });
cohortSchema.index({ tenantId: 1, status: 1, startDate: -1 });

const CohortModel = mongoose.model("CohortModel", cohortSchema);
module.exports = CohortModel;
