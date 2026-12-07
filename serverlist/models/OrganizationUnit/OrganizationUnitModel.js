const mongoose = require("mongoose");
const {
  multilingualRequired,
  multilingualOptional,
} = require("../../utils/Language/multilingual");

const organizationUnitSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
      required: true,
    },
    name: multilingualRequired, // Engineering College, Social Science College, Computer Science Department, etc.
    typeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationUnitTypeModel",
    },
    parentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationUnitModel",
    },
    description: multilingualOptional,
    // Controller values: active, archived.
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
  { timestamps: true, optimisticConcurrency: true },
);

organizationUnitSchema.index(
  { tenantId: 1, parentId: 1, "name.en": 1 },
  {
    name: "uniq_active_sibling_name",
    unique: true,
  },
);

organizationUnitSchema.index({
  tenantId: 1,
  parentId: 1,
  status: 1,
});

const OrganizationUnitModel = mongoose.model(
  "OrganizationUnitModel",
  organizationUnitSchema,
);
module.exports = OrganizationUnitModel;
