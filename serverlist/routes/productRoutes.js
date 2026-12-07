const express = require("express");
const controller = require("../controllers/ProductController/ProductController");

const router = express.Router();
router.route("/").get(controller.listProducts).post(controller.createProduct);
router.route("/:id").get(controller.getProduct).patch(controller.updateProduct).delete(controller.deleteProduct);

module.exports = router;
