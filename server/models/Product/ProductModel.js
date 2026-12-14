const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 160 },
    description: { type: String, trim: true, maxlength: 2000, default: "" },
    sku: { type: String, required: true, trim: true, uppercase: true, maxlength: 64 },
    category: { type: String, trim: true, maxlength: 100, default: "" },
    price: { type: Number, required: true, min: 0 },
    currency: { type: String, trim: true, uppercase: true, minlength: 3, maxlength: 3, default: "USD" },
    stock: { type: Number, required: true, min: 0, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, optimisticConcurrency: true },
);

productSchema.index({ sku: 1 }, { unique: true });
productSchema.index({ isActive: 1, category: 1, name: 1 });

module.exports = mongoose.model("ProductModel", productSchema);
