const service = require("../services/transactionService");

exports.create = async (req, res, next) => {
  try {
    const data = await service.createTransaction(req.body);
    res.status(201).json(data);
  } catch (err) {
    next(err);
  }
};

exports.list = async (req, res, next) => {
  try {
    const data = await service.listTransactions(req.query);
    res.json(data);
  } catch (err) {
    next(err);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const tx = await service.getTransactionById(req.params.id);
    if (!tx) return res.status(404).json({ message: "Not found" });
    res.json(tx);
  } catch (err) {
    next(err);
  }
};

exports.patch = async (req, res, next) => {
  try {
    const updated = await service.updateTransaction(req.params.id, req.body);
    if (!updated) return res.status(404).json({ message: "Not found" });
    res.json(updated);
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const ok = await service.deleteTransaction(req.params.id);
    if (!ok) return res.status(404).json({ message: "Not found" });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};

exports.getSummary = async (req, res, next) => {
  try {
    const data = await service.summary(req.query);
    res.json(data);
  } catch (err) {
    next(err);
  }
};
