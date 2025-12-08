const express = require("express");
const app = express();

const logger = require("./src/middleware/logger");
const errorHandler = require("./src/middleware/errorHandler");

// ROUTES
const transactionRoutes = require("./routes/transactionRoutes");

// MIDDLEWARE
app.use(express.json());
app.use(logger);

// HEALTH CHECK
app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

// TRANSACTION MODULE
app.use("/transactions", transactionRoutes);

// OPTIONAL GLOBAL SUMMARY ROUTE
app.get("/summary", async (req, res, next) => {
  const controller = require("./controllers/transactionController");
  controller.getSummary(req, res, next);
});

// GLOBAL ERROR HANDLER
app.use(errorHandler);

module.exports = app;
