const mongoose = require("mongoose");
const {
  multilingualRequired,
} = require("../../utils/Language/multilingual");

// An organization or person that pays for students, such as an employer, a
// ministry or an NGO. A relative who pays once needs only Payment.payerName.
const sponsorSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
      required: true,
    },
    code: { type: String, trim: true, lowercase: true, required: true },
    name: multilingualRequired,
    sponsorType: {
      type: String,
      enum: ["government_agency", "employer", "ngo", "foundation", "individual", "other"],
      required: true,
    },
    // Whom finance talks to about bills.
    contact: {
      type: new mongoose.Schema(
        {
          name: { type: String, trim: true },
          phone: { type: String, trim: true },
          email: { type: String, trim: true, lowercase: true },
          address: { type: String, trim: true },
        },
        { _id: false },
      ),
      default: () => ({}),
    },
    taxNumber: { type: String, trim: true }, // TIN, printed on its invoices.
    // inactive = no new sponsorship can be approved. Old ones stay valid.
    status: { type: String, enum: ["active", "inactive"], default: "active" },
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

sponsorSchema.index({ tenantId: 1, code: 1 }, { unique: true });
sponsorSchema.index({ tenantId: 1, status: 1, sponsorType: 1 });
sponsorSchema.index(
  { tenantId: 1, sourceSystem: 1, externalId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      sourceSystem: { $type: "string" },
      externalId: { $type: "string" },
    },
  },
);

const SponsorModel = mongoose.model("SponsorModel", sponsorSchema);
module.exports = SponsorModel;
