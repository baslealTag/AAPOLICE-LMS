const mongoose = require("mongoose");

const {
  multilingualRequired,
  multilingualOptional,
} = require("../../utils/Language/multilingual");

const programTypeSchema = new mongoose.Schema(
  {
    name: multilingualRequired, // TVET, Degree, Diploma, Certificate, Short Course, etc.

    description: multilingualOptional,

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
  {
    timestamps: true,
    optimisticConcurrency: true,
  },
);

programTypeSchema.index(
  { "name.en": 1 },
  {
    unique: true,
    name: "program_type_name_en_unique",
  },
);

programTypeSchema.index(
  { "name.am": 1 },
  {
    unique: true,
    name: "program_type_name_am_unique",
  },
);

const ProgramTypeModel = mongoose.model("ProgramTypeModel", programTypeSchema);

module.exports = ProgramTypeModel;
