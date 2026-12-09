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
    name: multilingualRequired, // question: What is two or more persons have same full name is it possible? is not how we control?
    personalTitle: multilingualOptional, // e.g., Dr.; not a job title

    personalPhone: {
      type: String,
      trim: true,
    },

    gender: {
      type: String,
      enum: ["male", "female"],
    },

    dateOfBirth: {
      type: Date,
      required: true
    },

    address: {
      type: addressSchema,
      default: undefined,
    },

    profilePictureAssetId: {
      type: String,
      trim: true,
    },
    signature: {
      type: String,
      trim: true,
    }, // Base64-encoded personal or student signature image/data URL.
  },
  {
    timestamps: true,
    optimisticConcurrency: true,
  },
);

// Keep these for name sorting and cursor pagination.
// They do not scope queries to an organization.
personSchema.index(
  { "name.en": 1, _id: 1 },
  { name: "person_name_en_sort" },
);

personSchema.index(
  { "name.am": 1, _id: 1 },
  { name: "person_name_am_sort" },
);

module.exports = mongoose.model("PersonModel", personSchema);