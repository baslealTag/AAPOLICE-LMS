const mongoose = require("mongoose");
const {
  multilingualRequired,
  multilingualOptional,
} = require("../../utils/Language/multilingual");

const organizationSchema = new mongoose.Schema(
  {
    name: multilingualRequired,

    parentOrg: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
    },
    description: multilingualOptional,
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
    isBranch: {
      type: String,
      enum: ["yes", "no"],
      default: "no",
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
      required: true,
    },
  },
  {
    timestamps: true,
    optimisticConcurrency: true,
  },
);

organizationSchema.index({ parentOrg: 1 });
organizationSchema.index({ status: 1 });
organizationSchema.index({ isBranch: 1 });

organizationSchema.index({ "name.en": 1, "name.am": 1 });

const OrganizationModel = mongoose.model(
  "OrganizationModel",
  organizationSchema,
);

module.exports = OrganizationModel;
