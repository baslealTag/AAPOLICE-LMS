const mongoose = require("mongoose");
const { multilingualRequired } = require("../../utils/Language/multilingual");

const groupSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "OrganizationModel",
    },
    name: multilingualRequired,
    lstOfPrms: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "PermissionModel",
      },
    ],
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserModel",
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

groupSchema.index({ createdAt: -1, _id: -1 });
groupSchema.index({ createdAt: 1, _id: 1 });

groupSchema.index({ status: 1, createdAt: -1, _id: -1 });
groupSchema.index({ status: 1, createdAt: 1, _id: 1 });
groupSchema.index({ "name.en": 1, status: 1, createdAt: -1, _id: -1 });
groupSchema.index({ "name.am": 1, status: 1, createdAt: -1, _id: -1 });
groupSchema.index({ "name.en": 1, status: 1, createdAt: 1, _id: 1 });
groupSchema.index({ "name.am": 1, status: 1, createdAt: 1, _id: 1 });

groupSchema.index({ lstOfPrms: 1, status: 1, createdAt: -1, _id: -1 });
groupSchema.index({ lstOfPrms: 1, status: 1, createdAt: 1, _id: 1 });

const GroupModel = mongoose.model("GroupModel", groupSchema);
module.exports = GroupModel;
