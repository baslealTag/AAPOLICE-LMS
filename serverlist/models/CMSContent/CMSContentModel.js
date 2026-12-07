const mongoose = require("mongoose");
const { multilingual } = require("../../utils/Language/multilingual");

const cMSContentSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
    },
    slug: {
      type: String,
      trim: true,
      lowercase: true,
    },
    revision: {
      type: Number,
      default: 1,
    },
    // Controller values: page, announcement, news, faq.
    kind: {
      type: String,
      default: "page",
    },
    title: multilingual,
    body: multilingual,
    // Controller values: public, students, staff, authenticated.
    audience: {
      type: String,
      default: "public",
    },
    organizationUnitId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationUnitModel",
    },
    mediaAssetIds: {
      type: [String],
      default: [],
    }, // Media upload paths.
    workflowInstanceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "WorkflowInstanceModel",
    },
    // Controller values: draft, published, retired.
    status: {
      type: String,
      enum: ["draft", "published", "retired"],
      default: "draft",
    },
    publishAt: Date,
    unpublishAt: Date,
    publishedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
    },
  },
  { timestamps: true, optimisticConcurrency: true },
);

cMSContentSchema.index(
  {
    tenantId: 1,
    slug: 1,
    revision: 1,
  },
  {
    unique: true,
  },
);

cMSContentSchema.index({
  tenantId: 1,
  audience: 1,
  status: 1,
  publishAt: -1,
});

const CMSContentModel = mongoose.model("CMSContentModel", cMSContentSchema);
module.exports = CMSContentModel;
