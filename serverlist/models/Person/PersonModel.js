const mongoose = require("mongoose");
const {
  multilingualRequired,
  multilingualOptional,
} = require("../../utils/Language/multilingual");

const addressSchema = new mongoose.Schema(
  {
    region: multilingualOptional,
    city: multilingualOptional,
    zone: multilingualOptional, // Zone or sub-city, depending on locality
    woreda: multilingualOptional,
    kebele: multilingualOptional,
    details: multilingualOptional,
  },
  { _id: false },
);

const personSchema = new mongoose.Schema(
  {
    // when he start to register fetch his info in this model by phone or email if found push this tenant in this array not create new row.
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
    personalTitle: multilingualOptional,
    phoneNumbers: {
      type: String,
      required: true,
      trim: true,
    },
    fyadaNumber: {
      type: String,
      required: true,
    },
    faydaVerifiedAt: {
      type: Date,
      default: null,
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
    dateOfBirth: {
      type: Date,
      required: true,
    },
    address: {
      type: addressSchema,
      default: null,
    },

    profilePictureAssetId: {
      type: String,
      trim: true,
    },
    signature: {
      type: String,
      trim: true,
    }, // Base64-encoded personal or student signature image/data URL.
    // suggestion remove the status
    // status: {
    //   type: String,
    //   enum: ["active", "inactive"],
    //   default: "active",
    // },
  },

  {
    timestamps: true,
    optimisticConcurrency: true,
  },
);

// Keep these for name sorting and cursor pagination.
// They do not scope queries to an organization.

personSchema.index(
  { email: 1 },
  {
    unique: true,
    name: "person_email_unique",
  },
);

personSchema.index(
  { fyadaNumber: 1 },
  {
    unique: true,
    name: "person_fyadaNumber_unique",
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

module.exports = mongoose.model("PersonModel", personSchema);
