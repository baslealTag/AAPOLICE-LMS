const mongoose = require("mongoose");
const { multilingualRequired } = require("../../utils/Language/multilingual");

const permissionCategorySchema = new mongoose.Schema(
  {
    name: multilingualRequired,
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

permissionCategorySchema.index({ createdAt: 1 });
permissionCategorySchema.index({ createdAt: -1 });
permissionCategorySchema.index({ createdBy: 1, createdAt: -1 });

permissionCategorySchema.index({ createdAt: 1, _id: 1 });
permissionCategorySchema.index({ "name.en": 1, createdAt: -1, _id: -1 });
permissionCategorySchema.index({ "name.am": 1, createdAt: -1, _id: -1 });

const PermissionCategoryModel = mongoose.model(
  "PermissionCategoryModel",
  permissionCategorySchema,
);
module.exports = PermissionCategoryModel;
