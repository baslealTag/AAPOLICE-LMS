const mongoose = require("mongoose");
const { multilingualRequired } = require("../../utils/Language/multilingual");

const buildMultilingualLines = (languages) => {
  const output = {};

  for (const lang of Object.keys(languages)) {
    output[lang] = {
      type: Number,
      required: true,
    };
  }

  return output;
};
const userPositionSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
    organizationUnitId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationUnitModel",
    },
    name: multilingualRequired, // e.g. Electrical Engineering Department Head, Computer Science Professor, etc.
    officialTitle: {
      title: multilingualRequired,
      lines: buildMultilingualLines(multilingualRequired),
    }, // e.g. Head of Electrical Engineering Department, Professor of Computer Science, etc.
    startDate: {
      type: Date,
    },
    endDate: Date,
    // Controller values: active, expired.
    status: {
      type: String,
      enum: ["active", "expired"],
      default: "active",
    },
    courseEligible: {
      type: String,
      enum: ["yes", "no"],
      default: "no",
    },
    advisingEligible: {
      type: String,
      enum: ["yes", "no"],
      default: "no",
    },
    temporaryDelegateAssigned: {
      type: String,
      enum: ["yes", "no"],
      default: "no",
    },

    delegated_personnel: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
      required: function () {
        return this.temporaryDelegateAssigned === "yes";
      },
    }, // modified by basleal on temporaryDelegatedAssigned yes
    sourceSystem: {
      type: String,
      trim: true,
    },
    externalPersonId: {
      type: String,
      trim: true,
    },
    externalId: {
      type: String,
      trim: true,
    },
    importBatchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ImportBatchModel",
    },
    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
  },
  { timestamps: true, optimisticConcurrency: true },
);
userPositionSchema.index(
  { tenantId: 1, "name.en": 1 },
  {
    unique: true,
    name: "user_position_active_tenant_name_en_unique",
    partialFilterExpression: { status: "active" },
  },
);

userPositionSchema.index(
  { tenantId: 1, "name.am": 1 },
  {
    unique: true,
    name: "user_position_active_tenant_name_am_unique",
    partialFilterExpression: { status: "active" },
  },
);
userPositionSchema.index({
  tenantId: 1,
  personId: 1,
  status: 1,
  startDate: -1,
  _id: -1,
});

userPositionSchema.index({
  tenantId: 1,
  organizationUnitId: 1,
  status: 1,
  startDate: -1,
  _id: -1,
});

userPositionSchema.index({
  tenantId: 1,
  courseEligible: 1,
  status: 1,
  organizationUnitId: 1,
});

userPositionSchema.index({
  tenantId: 1,
  advisingEligible: 1,
  status: 1,
  organizationUnitId: 1,
});

userPositionSchema.index(
  {
    tenantId: 1,
    delegated_personnel: 1,
    temporaryDelegateAssigned: 1,
    status: 1,
    endDate: 1,
  },
  {
    partialFilterExpression: {
      delegated_personnel: { $type: "objectId" },
    },
  },
);

userPositionSchema.index(
  {
    tenantId: 1,
    sourceSystem: 1,
    externalId: 1,
  },
  {
    unique: true,
    partialFilterExpression: {
      sourceSystem: { $type: "string" },
      externalId: { $type: "string" },
    },
  },
);

userPositionSchema.index(
  {
    tenantId: 1,
    sourceSystem: 1,
    externalPersonId: 1,
  },
  {
    partialFilterExpression: {
      sourceSystem: { $type: "string" },
      externalPersonId: { $type: "string" },
    },
  },
);

userPositionSchema.index({
  tenantId: 1,
  "name.en": 1,
  status: 1,
  _id: 1,
});

userPositionSchema.index({
  tenantId: 1,
  "officialTitle.en": 1,
  status: 1,
  _id: 1,
});

const UserPositionModel = mongoose.model(
  "UserPositionModel",
  userPositionSchema,
);
module.exports = UserPositionModel;
