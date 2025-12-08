const fs = require("fs").promises;
const path = require("path");

const DATA_DIR = path.join(__dirname, "..", "data");
const FILE_PATH = path.join(DATA_DIR, "transactions.json");

async function ensureFile() {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.access(FILE_PATH);
  } catch (err) {
    await fs.writeFile(FILE_PATH, "[]", "utf8");
  }
}

async function readAll() {
  await ensureFile();
  const raw = await fs.readFile(FILE_PATH, "utf8");
  try {
    return JSON.parse(raw);
  } catch {
    await fs.writeFile(FILE_PATH, "[]");
    return [];
  }
}

async function writeAll(data) {
  await ensureFile();
  await fs.writeFile(FILE_PATH, JSON.stringify(data, null, 2));
}

module.exports = { readAll, writeAll };
