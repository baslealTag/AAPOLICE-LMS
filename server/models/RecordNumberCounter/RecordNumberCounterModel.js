const mongoose = require("mongoose");
const { RECORD_NUMBER_TYPES } = require("../../utils/recordNumberTypes");
const { wholeNumber } = require("../../utils/wholeNumber");

// The last number used for one kind of record in one year. Written only by the
// system, with one atomic $inc, so two records never get the same number.
const recordNumberCounterSchema = new mongoose.Schema(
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
    // The year as printed in the number, or "all" when no year is shown.
    period: { type: String, match: /^(\d{4}|all)$/, required: true },
    lastNumber: { type: Number, min: 0, default: 0, validate: wholeNumber },
  },
  { timestamps: true, optimisticConcurrency: true },
);

recordNumberCounterSchema.index(
  { tenantId: 1, numberType: 1, period: 1 },
  { unique: true },
);

const RecordNumberCounterModel = mongoose.model(
  "RecordNumberCounterModel",
  recordNumberCounterSchema,
);

module.exports = RecordNumberCounterModel;
