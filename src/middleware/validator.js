exports.validateTransaction = (req, res, next) => {
  const { type, amount, date } = req.body;

  if (!type || !["income", "expense"].includes(type))
    return res.status(400).json({ message: "Invalid type" });

  if (amount === undefined || isNaN(Number(amount)))
    return res.status(400).json({ message: "Amount must be number" });

  if (date && isNaN(Date.parse(date)))
    return res.status(400).json({ message: "Invalid date" });

  next();
};
