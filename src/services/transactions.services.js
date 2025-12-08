const { readAll, writeAll } = require("../models/transactionModel");
const cache = require("../utils/cacheService");
const { nanoid } = require("nanoid");

const TTL = 60;

function monthKey(date) {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function summaryCacheKey(filters) {
  const { category, dateFrom, dateTo, month } = filters;
  return `summary:${category || "*"}:${dateFrom || "*"}:${dateTo || "*"}:${month || "*"}`;
}

async function createTransaction(body) {
  const list = await readAll();
  const now = new Date().toISOString();

  const tx = {
    id: nanoid(),
    type: body.type,
    category: body.category,
    amount: Number(body.amount),
    date: body.date ? new Date(body.date).toISOString() : now,
    notes: body.notes || null,
    createdAt: now,
    updatedAt: now,
  };

  list.push(tx);
  await writeAll(list);
  cache.clear();

  return tx;
}

async function listTransactions(filters = {}) {
  let list = await readAll();

  if (filters.category)
    list = list.filter((t) => t.category === filters.category);

  if (filters.dateFrom)
    list = list.filter((t) => new Date(t.date) >= new Date(filters.dateFrom));

  if (filters.dateTo)
    list = list.filter((t) => new Date(t.date) <= new Date(filters.dateTo));

  return list;
}

async function getTransactionById(id) {
  const list = await readAll();
  return list.find((t) => t.id === id) || null;
}

async function updateTransaction(id, patch) {
  const list = await readAll();
  const index = list.findIndex((t) => t.id === id);
  if (index === -1) return null;

  const updated = {
    ...list[index],
    ...patch,
    amount: patch.amount ? Number(patch.amount) : list[index].amount,
    updatedAt: new Date().toISOString(),
  };

  list[index] = updated;
  await writeAll(list);
  cache.clear();

  return updated;
}

async function deleteTransaction(id) {
  const list = await readAll();
  const index = list.findIndex((t) => t.id === id);
  if (index === -1) return false;

  list.splice(index, 1);
  await writeAll(list);
  cache.clear();

  return true;
}

async function summary(filters = {}) {
  const key = summaryCacheKey(filters);
  const cached = cache.get(key);
  if (cached) return { ...cached, fromCache: true };

  const list = await listTransactions(filters);

  let income = 0;
  let expenses = 0;
  const monthly = {};

  list.forEach((t) => {
    if (t.type === "income") income += t.amount;
    if (t.type === "expense") expenses += t.amount;

    const mKey = monthKey(t.date);
    if (!monthly[mKey]) monthly[mKey] = { income: 0, expense: 0 };

    if (t.type === "income") monthly[mKey].income += t.amount;
    else monthly[mKey].expense += t.amount;
  });

  const result = {
    income,
    expenses,
    balance: income - expenses,
    monthlyTrend: Object.entries(monthly).map(([m, v]) => ({
      month: m,
      income: v.income,
      expense: v.expense,
      balance: v.income - v.expense,
    })),
  };

  cache.set(key, result, TTL);
  return { ...result, fromCache: false };
}

module.exports = {
  createTransaction,
  listTransactions,
  getTransactionById,
  updateTransaction,
  deleteTransaction,
  summary,
};
