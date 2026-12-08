const mongoose = require("mongoose");
const {
  multilingualRequired,
  multilingualOptional,
} = require("../../utils/Language/multilingual");


// const addressSchema = new Schema(
//   {
//     region: multilingualOptional,
//     zone: multilingualOptional, // or sub-city for Addis Ababa
//     woreda: multilingualOptional,
//     kebele: multilingualOptional,
//     city: multilingualOptional,
//     details: multilingualOptional, // house number, landmark
//   },
//   { _id: false },
// );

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
    id_number: {
      type: String,
      required: true,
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
    dateOfBirth: {
      type: Date,
      required: true,
    },
    address: multilingualOptional, // according to my opinion it is better to make it required if possible , all woreda, zone etc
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
  { id_number: 1 },
  {
    unique: true,
    name: "person_id_number_unique",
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
