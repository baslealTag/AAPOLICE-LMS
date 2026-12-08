const mongoose = require("mongoose");
const {
  multilingualRequired,
  multilingualOptional,
} = require("../../utils/Language/multilingual");

const organizationUnitTypeSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
      required: true,
    },
    name: multilingualRequired, // Campus, College, Department, Program, Section, Class, etc.
    description: multilingualOptional,
    allowedParentTypeIds: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "OrganizationUnitTypeModel",
        },
      ],
      default: [],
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
  { timestamps: true, optimisticConcurrency: true },
);

organizationUnitTypeSchema.index(
  { tenantId: 1, "name.en": 1 },
  {
    unique: true,
  },
);
organizationUnitTypeSchema.index(
  { tenantId: 1, "name.am": 1 },
  {
    unique: true,
  },
);


const OrganizationUnitTypeModel = mongoose.model(
  "OrganizationUnitTypeModel",
  organizationUnitTypeSchema,
);
module.exports = OrganizationUnitTypeModel;
