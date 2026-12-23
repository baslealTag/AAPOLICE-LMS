const mongoose = require("mongoose");
const {
  multilingualRequired,
  multilingualOptional,
} = require("../../utils/Language/multilingual");

// A collection of reusable questions inside a department. Each teacher also has
// a private one for their own questions, with the code private_<userPositionId>,
// themselves as the only owner and shareWithUnit = no. The server creates it.
const questionBankSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
      required: true,
    },
    code: { type: String, trim: true, lowercase: true },
    name: multilingualRequired,
    description: multilingualOptional,
    ownerUnitId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationUnitModel",
    },
    // Empty = any course of the owner unit.
    courseIds: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "CourseModel",
        },
      ],
      default: [],
    },
    access: {
      type: [
        new mongoose.Schema(
          {
            userPositionId: {
              type: mongoose.Schema.Types.ObjectId,
              ref: "UserPositionModel",
            },
            role: { type: String, enum: ["owner", "editor", "viewer"] },
          },
          { _id: false },
        ),
      ],
      default: [],
    },
    // yes = every course-eligible position in ownerUnit can view.
    shareWithUnit: { type: String, enum: ["yes", "no"], default: "no" },
    status: {
      type: String,
      enum: ["active", "archived"],
      default: "active",
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
  },
  { timestamps: true, optimisticConcurrency: true },
);

questionBankSchema.index({ tenantId: 1, code: 1 }, { unique: true });
questionBankSchema.index({ tenantId: 1, ownerUnitId: 1, status: 1 });
questionBankSchema.index({ tenantId: 1, courseIds: 1 });
questionBankSchema.index({ tenantId: 1, "access.userPositionId": 1 });

const QuestionBankModel = mongoose.model(
  "QuestionBankModel",
  questionBankSchema,
);
module.exports = QuestionBankModel;
