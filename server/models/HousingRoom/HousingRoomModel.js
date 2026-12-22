const mongoose = require("mongoose");
const { multilingualOptional } = require("../../utils/Language/multilingual");

// One dormitory room and its beds. Who sleeps in a bed is stored in
// HousingAllocationModel, not here.
const housingRoomSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
      required: true,
    },
    code: { type: String, trim: true, lowercase: true }, // block-12-204
    campusId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationUnitModel",
    },
    // Unit that manages the room, such as the student housing office.
    organizationUnitId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationUnitModel",
    },
    buildingCode: { type: String, trim: true, lowercase: true }, // block-12
    buildingName: multilingualOptional,
    floor: { type: String, trim: true },
    roomNumber: { type: String, trim: true },
    roomType: {
      type: String,
      enum: ["single", "double", "shared", "apartment", "other"],
      default: "shared",
    },
    // Same values as Person.gender, plus any for family or staff rooms.
    genderPolicy: { type: String, enum: ["male", "female", "any"] },
    // Empty = open to every level.
    academicLevelIds: {
      type: [
        { type: mongoose.Schema.Types.ObjectId, ref: "AcademicLevelModel" },
      ],
      default: [],
    },
    // Room capacity is the number of available beds. Each bed's automatic
    // _id is named by the allocation.
    beds: {
      type: [
        new mongoose.Schema({
          label: { type: String, trim: true }, // A, B, upper-1
          status: {
            type: String,
            enum: ["available", "out_of_service"],
            default: "available",
          },
        }),
      ],
      default: [],
    },
    features: {
      type: [{ type: String, trim: true, lowercase: true }], // ground_floor, accessible, private_bathroom
      default: [],
    },
    note: multilingualOptional,
    status: {
      type: String,
      enum: ["active", "inactive", "under_maintenance"],
      default: "active",
    },
    sourceSystem: { type: String, trim: true },
    externalId: { type: String, trim: true },
    importBatchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ImportBatchModel",
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
  },
  { timestamps: true, optimisticConcurrency: true },
);

housingRoomSchema.index({ tenantId: 1, code: 1 }, { unique: true });
housingRoomSchema.index({
  tenantId: 1,
  campusId: 1,
  genderPolicy: 1,
  status: 1,
});
housingRoomSchema.index({
  tenantId: 1,
  buildingCode: 1,
  floor: 1,
  roomNumber: 1,
});
housingRoomSchema.index(
  { tenantId: 1, sourceSystem: 1, externalId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      sourceSystem: { $type: "string" },
      externalId: { $type: "string" },
    },
  },
);

const HousingRoomModel = mongoose.model("HousingRoomModel", housingRoomSchema);
module.exports = HousingRoomModel;
