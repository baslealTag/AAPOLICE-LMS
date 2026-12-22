const mongoose = require("mongoose");
const { multilingualOptional } = require("../../utils/Language/multilingual");

// One student given one bed for one period, from reservation to check-out.
// Moving rooms ends this record and starts a new one.
const housingAllocationSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
      required: true,
    },
    housingApplicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "HousingApplicationModel",
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentModel",
    },
    roomId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "HousingRoomModel",
    },
    bedId: mongoose.Schema.Types.ObjectId, // Embedded HousingRoom beds._id; no ref.
    academicYearId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AcademicYearModel",
    },
    // null = the whole academic year.
    academicTermId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AcademicTermModel",
      default: null,
    },
    // Planned stay: inclusive start, exclusive end.
    startsAt: Date,
    endsAt: Date,
    allocatedAt: Date,
    allocatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
    // A reservation not checked in by this time may be given to someone else.
    checkInDeadlineAt: Date,
    checkIn: {
      type: new mongoose.Schema(
        {
          at: Date,
          recordedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "UserModel",
          },
          keyNumber: { type: String, trim: true },
          conditionNote: multilingualOptional,
          photoPaths: { type: [{ type: String, trim: true }], default: [] },
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    checkOut: {
      type: new mongoose.Schema(
        {
          at: Date,
          recordedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "UserModel",
          },
          keyReturned: { type: String, enum: ["yes", "no"] },
          damageFound: { type: String, enum: ["yes", "no"] },
          conditionNote: multilingualOptional,
          photoPaths: { type: [{ type: String, trim: true }], default: [] },
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    // Set on a room change: the allocation this one continues.
    previousAllocationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "HousingAllocationModel",
    },
    // When and by whom the bed was given up, for ended and cancelled records.
    endedAt: Date,
    endedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
    endReason: {
      type: String,
      enum: [
        "period_ended",
        "room_change",
        "left_housing",
        "withdrawn_from_study",
        "graduated",
        "removed",
        "not_checked_in",
        "other",
      ],
    },
    endNote: multilingualOptional,
    status: {
      type: String,
      enum: ["reserved", "checked_in", "ended", "cancelled"],
      default: "reserved",
    },
    // "yes" while the record holds the bed; the service sets "no" when it is
    // ended or cancelled.
    current: { type: String, enum: ["yes", "no"], default: "yes" },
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

// One student per bed and period. A whole-year and a one-term allocation of
// the same bed are different keys, so the service also checks the dates.
housingAllocationSchema.index(
  { tenantId: 1, bedId: 1, academicYearId: 1, academicTermId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      current: "yes",
      bedId: { $type: "objectId" },
    },
  },
);
// One bed per student and period.
housingAllocationSchema.index(
  { tenantId: 1, studentId: 1, academicYearId: 1, academicTermId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      current: "yes",
      studentId: { $type: "objectId" },
    },
  },
);
housingAllocationSchema.index({ tenantId: 1, roomId: 1, current: 1 });
housingAllocationSchema.index({ tenantId: 1, housingApplicationId: 1 });
housingAllocationSchema.index({
  tenantId: 1,
  status: 1,
  checkInDeadlineAt: 1,
});
housingAllocationSchema.index({ tenantId: 1, status: 1, endsAt: 1 });
housingAllocationSchema.index(
  { tenantId: 1, sourceSystem: 1, externalId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      sourceSystem: { $type: "string" },
      externalId: { $type: "string" },
    },
  },
);

const HousingAllocationModel = mongoose.model(
  "HousingAllocationModel",
  housingAllocationSchema,
);
module.exports = HousingAllocationModel;
