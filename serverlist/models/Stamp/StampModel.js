const mongoose = require("mongoose");
const { multilingualRequired } = require("../../utils/Language/multilingual");

const stampSchema = new mongoose.Schema(
  {
    name: multilingualRequired,
    organizationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
      required: true,
    },
    organizationUnitId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationUnitModel",
    },
    orgType: {
      type: String,
      enum: ["organization", "unit"],
      default: "organization",
    },

    // What the stamp is used on.
    stampType: {
      type: String,
      enum: ["letter", "attachment", "other"],
      required: true,
    },

    stamp: {
      type: String,
      trim: true,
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
      required: true,
    },
  },
  { timestamps: true, optimisticConcurrency: true },
);

// One active stamp per owner and stamp type; retire the old one before uploading a new one.
stampSchema.index(
  {
    organizationId: 1,
    orgType: 1,
    organizationUnitId: 1,
    stampType: 1,
  },
  {
    unique: true,
    partialFilterExpression: { status: "active" },
    name: "stamp_active_owner_type_unique",
  },
);
// name unique
stampSchema.index(
  {
    organizationId: 1,
    organizationUnitId: 1,
    "name.en": 1,
    "name.am": 1,
  },
  {
    unique: true,
  },
);

const StampModel = mongoose.model("StampModel", stampSchema);
module.exports = StampModel;
