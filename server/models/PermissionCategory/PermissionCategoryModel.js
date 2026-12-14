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

// English and Amharic names are each unique across the catalog.
permissionCategorySchema.index({ "name.en": 1 }, { unique: true });

permissionCategorySchema.index({ "name.am": 1 }, { unique: true });

// Stable pagination by creation date, with _id as the tie-breaker.
// Supports newest-first and oldest-first listing.
permissionCategorySchema.index({ createdAt: -1, _id: -1 });

const PermissionCategoryModel = mongoose.model(
  "PermissionCategoryModel",
  permissionCategorySchema,
);
module.exports = PermissionCategoryModel;
