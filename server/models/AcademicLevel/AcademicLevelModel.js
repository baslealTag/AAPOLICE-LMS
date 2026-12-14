const mongoose = require("mongoose");

const {
  multilingualRequired,
  multilingualOptional,
} = require("../../utils/Language/multilingual");

const academicLevelSchema = new mongoose.Schema(
  {
    name: multilingualRequired, // Undergraduate, Graduate, Postgraduate, etc.

    description: multilingualOptional,

    levelCode: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },

    levelNumber: {
      type: Number,
      required: true,
      min: 1,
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

academicLevelSchema.index(
  { levelCode: 1 },
  {
    unique: true,
    name: "academic_level_code_unique",
  },
);

academicLevelSchema.index(
  { levelNumber: 1 },
  {
    unique: true,
    name: "academic_level_number_unique",
  },
);

const AcademicLevelModel = mongoose.model(
  "AcademicLevelModel",
  academicLevelSchema,
);

module.exports = AcademicLevelModel;
