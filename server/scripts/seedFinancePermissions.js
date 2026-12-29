// Adds the finance permissions to the catalog. Safe to run again.
// Usage: MONGODB_URI=... node scripts/seedFinancePermissions.js <userId>
require("dotenv").config();
const mongoose = require("mongoose");
const models = require("../models");
const permissions = require("../services/Finance/permissions");

const seedFinancePermissions = async (createdBy) => {
  const category = await models.PermissionCategoryModel.findOneAndUpdate(
    { "name.en": "Finance" },
    { $setOnInsert: { name: { en: "Finance", am: "ፋይናንስ" }, createdBy } },
    { upsert: true, new: true },
  );
  for (const [code_name, en, am, isSensitivePermission] of permissions) {
    await models.PermissionModel.updateOne(
      { code_name },
      {
        $setOnInsert: {
          name: { en, am },
          category: category._id,
          isSensitivePermission,
          createdBy,
        },
      },
      { upsert: true },
    );
  }
};

if (require.main === module) {
  const userId = process.argv[2];
  if (!process.env.MONGODB_URI || !mongoose.isValidObjectId(userId)) {
    console.error("Set MONGODB_URI and give the id of the user who creates them.");
    process.exit(1);
  }
  mongoose
    .connect(process.env.MONGODB_URI)
    .then(() => seedFinancePermissions(userId))
    .then(() => console.log("Finance permissions are ready."))
    .catch((error) => {
      console.error(error.message);
      process.exitCode = 1;
    })
    .finally(() => mongoose.disconnect());
}

module.exports = { seedFinancePermissions };
