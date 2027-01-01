const mongoose = require("mongoose");
const { RECORD_NUMBER_TYPES } = require("../../utils/recordNumberTypes");
const { wholeNumber } = require("../../utils/wholeNumber");

// How one university writes the numbers of one kind of record, such as
// DIS-2026-0001 for a disciplinary case. The last number used is kept in
// RecordNumberCounterModel, never here.
const recordNumberFormatSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
      required: true,
    },
    numberType: {
      type: String,
      enum: Object.keys(RECORD_NUMBER_TYPES),
      required: true,
    },
    // Without the last dash; the system adds it. Each part starts with a
    // letter, so a prefix never looks like a year or a number.
    prefix: {
      type: String,
      trim: true,
      uppercase: true,
      maxlength: 20,
      match: /^[A-Z][A-Z0-9]*(-[A-Z][A-Z0-9]*)*$/,
      required: true,
    },
    // Counting starts again at 1 each year, unless the year is not shown.
    year: {
      type: String,
      enum: ["gregorian", "ethiopian", "none"],
      default: "gregorian",
    },
    // Shortest length, filled with zeros. 4 gives 0001; 10000 still fits.
    digits: { type: Number, min: 3, max: 10, default: 4, validate: wholeNumber },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
  },
  { timestamps: true, optimisticConcurrency: true },
);

recordNumberFormatSchema.index({ tenantId: 1, numberType: 1 }, { unique: true });
recordNumberFormatSchema.index({ tenantId: 1, prefix: 1 }, { unique: true });

const RecordNumberFormatModel = mongoose.model(
  "RecordNumberFormatModel",
  recordNumberFormatSchema,
);

module.exports = RecordNumberFormatModel;
