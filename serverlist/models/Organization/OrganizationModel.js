const mongoose = require("mongoose");
const {
  multilingualRequired,
  multilingualOptional,
} = require("../../utils/Language/multilingual");

const organizationSchema = new mongoose.Schema(
  {
    name: multilingualRequired,

    description: multilingualOptional,
    isBranch: {
      type: String,
      enum: ["yes", "no"],
      default: "no",
    },
    parentOrg: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
      required: function () {
        return this.isBranch === "yes";
      },
    },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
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
organizationSchema.index({ "name.en": 1, "name.am": 1 }, { unique: true });

const OrganizationModel = mongoose.model(
  "OrganizationModel",
  organizationSchema,
);

module.exports = OrganizationModel;
