const mongoose = require("mongoose");
const { StatusCodes } = require("http-status-codes");
const ProductModel = require("../../models/Product/ProductModel");

const allowedFields = ["name", "description", "sku", "category", "price", "currency", "stock", "isActive"];
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const pickProductFields = (body) => Object.fromEntries(
  allowedFields.filter((field) => Object.hasOwn(body, field)).map((field) => [field, body[field]]),
);

const handleError = (res, error) => {
  if (error?.code === 11000) {
    return res.status(StatusCodes.CONFLICT).json({ message: "A product with this SKU already exists." });
  }
  if (error instanceof mongoose.Error.ValidationError || error instanceof mongoose.Error.CastError) {
    return res.status(StatusCodes.BAD_REQUEST).json({ message: "Invalid product data.", details: error.message });
  }
  return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ message: "An unexpected error occurred." });
};

exports.createProduct = async (req, res) => {
  try {
    const product = await ProductModel.create(pickProductFields(req.body || {}));
    return res.status(StatusCodes.CREATED).json({ data: product });
  } catch (error) { return handleError(res, error); }
};

exports.listProducts = async (req, res) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
    const filter = {};
    if (req.query.category) filter.category = req.query.category;
    if (req.query.isActive === "true" || req.query.isActive === "false") filter.isActive = req.query.isActive === "true";
    if (req.query.search) filter.$or = [
      { name: { $regex: escapeRegex(req.query.search), $options: "i" } },
      { sku: { $regex: escapeRegex(req.query.search), $options: "i" } },
    ];
    const [data, total] = await Promise.all([
      ProductModel.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
      ProductModel.countDocuments(filter),
    ]);
    return res.json({ data, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (error) { return handleError(res, error); }
};

exports.getProduct = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(StatusCodes.BAD_REQUEST).json({ message: "Invalid product ID." });
  try {
    const product = await ProductModel.findById(req.params.id);
    if (!product) return res.status(StatusCodes.NOT_FOUND).json({ message: "Product not found." });
    return res.json({ data: product });
  } catch (error) { return handleError(res, error); }
};

exports.updateProduct = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(StatusCodes.BAD_REQUEST).json({ message: "Invalid product ID." });
  const updates = pickProductFields(req.body || {});
  if (!Object.keys(updates).length) return res.status(StatusCodes.BAD_REQUEST).json({ message: "Provide at least one product field to update." });
  try {
    const product = await ProductModel.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
    if (!product) return res.status(StatusCodes.NOT_FOUND).json({ message: "Product not found." });
    return res.json({ data: product });
  } catch (error) { return handleError(res, error); }
};

exports.deleteProduct = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(StatusCodes.BAD_REQUEST).json({ message: "Invalid product ID." });
  try {
    const product = await ProductModel.findByIdAndDelete(req.params.id);
    if (!product) return res.status(StatusCodes.NOT_FOUND).json({ message: "Product not found." });
    return res.status(StatusCodes.NO_CONTENT).send();
  } catch (error) { return handleError(res, error); }
};
