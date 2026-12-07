const mongoose = require("mongoose");
const {
  multilingualRequired,
  multilingualOptional,
} = require("../../utils/Language/multilingual");

const personSchema = new mongoose.Schema(
  {
    tenantIds: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "OrganizationModel",
        },
      ],
      default: [],
    },
    name: multilingualRequired,
    namewithTitle: multilingualOptional,
    phoneNumbers: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
      required: true,
    },
    gender: {
      type: String,
      enum: ["male", "female"],
      required: true,
    },
    dateOfBirth: Date,
    address: multilingualOptional,
    profilePictureAssetId: {
      type: String,
      trim: true,
    }, // Shared person profile-picture media upload path.
    signature: {
      type: String,
      trim: true,
    }, // Base64-encoded personal or student signature image/data URL.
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

personSchema.index(
  { email: 1 },
  {
    unique: true,
    name: "person_email_unique",
  },
);

personSchema.index(
  { phoneNumbers: 1 },
  {
    name: "person_phone_lookup",
  },
);

personSchema.index(
  { "name.en": 1, _id: 1 },
  {
    name: "person_name_en_search",
  },
);

personSchema.index(
  { "name.am": 1, _id: 1 },
  {
    name: "person_name_am_search",
  },
);

personSchema.index(
  { tenantIds: 1, "name.en": 1, _id: 1 },
  { name: "person_tenant_name_en_search" },
);

personSchema.index(
  { tenantIds: 1, "name.am": 1, _id: 1 },
  { name: "person_tenant_name_am_search" },
);

personSchema.index(
  { tenantIds: 1, email: 1 },
  { name: "person_tenant_email_lookup" },
);

personSchema.index(
  { tenantIds: 1, phoneNumbers: 1 },
  { name: "person_tenant_phone_lookup" },
);

const PersonModel = mongoose.model("PersonModel", personSchema);
module.exports = PersonModel;
