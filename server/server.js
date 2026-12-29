require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const productRoutes = require("./routes/productRoutes");
const financeRoutes = require("./routes/financeRoutes");

const app = express();
app.use(express.json({ limit: "1mb" }));
app.get("/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api/products", productRoutes);
// The sign-in middleware must run before this line and set req.user from a
// verified session. Until then every finance request is answered with 401.
app.use("/api/finance", financeRoutes);
app.use((error, _req, res, _next) => {
  if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
    return res.status(400).json({ message: "Request body must be valid JSON." });
  }
  return res.status(500).json({ message: "An unexpected error occurred." });
});

const port = Number(process.env.PORT) || 3000;
async function start() {
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI must be set.");
  await mongoose.connect(process.env.MONGODB_URI);
  app.listen(port, () => console.log(`API listening on port ${port}`));
}

if (require.main === module) {
  start().catch((error) => { console.error("Unable to start API:", error.message); process.exitCode = 1; });
}

module.exports = app;
