const express = require("express");
const router = express.Router();
const controller = require("../controllers/transactionController");
const { validateTransaction } = require("../middleware/validator");

// create transaction
router.post("/", validateTransaction, controller.create);

// list transactions
router.get("/", controller.list);

// summary (can also be top-level /summary)
router.get("/summary", controller.getSummary);

// single transaction
router.get("/:id", controller.getById);

// update
router.patch("/:id", controller.patch);

// delete
router.delete("/:id", controller.remove);

module.exports = router;
