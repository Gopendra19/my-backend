const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());

// Serve frontend
app.use(express.static(path.join(__dirname, "../frontend")));

// File paths
const PRODUCTS_FILE = "./products.json";
const ORDERS_FILE = "./orders.json";
const REVIEWS_FILE = "./reviews.json";

/* ------------ Helper Functions ------------ */
function readJSON(file) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return [];
  }
}
function writeJSON(file, data) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

/* ------------ PRODUCTS ------------ */
app.get("/products", (req, res) => {
  res.json(readJSON(PRODUCTS_FILE));
});

app.post("/products", (req, res) => {
  const list = readJSON(PRODUCTS_FILE);
  const p = { id: req.body.id || Date.now(), ...req.body };
  list.push(p);
  writeJSON(PRODUCTS_FILE, list);
  res.json({ success: true, product: p });
});

app.put("/products/:id", (req, res) => {
  const id = req.params.id;
  let list = readJSON(PRODUCTS_FILE);
  const index = list.findIndex(x => String(x.id) === id);
  if (index === -1) return res.status(404).json({ error: "Not found" });

  list[index] = { ...list[index], ...req.body };
  writeJSON(PRODUCTS_FILE, list);
  res.json({ success: true });
});

app.delete("/products/:id", (req, res) => {
  let list = readJSON(PRODUCTS_FILE);
  list = list.filter(x => String(x.id) !== req.params.id);
  writeJSON(PRODUCTS_FILE, list);
  res.json({ success: true });
});

/* ------------ ORDERS ------------ */
app.get("/orders", (req, res) => {
  res.json(readJSON(ORDERS_FILE));
});

app.post("/orders", (req, res) => {
  const list = readJSON(ORDERS_FILE);
  const o = { id: req.body.id || Date.now(), ...req.body };
  list.push(o);
  writeJSON(ORDERS_FILE, list);
  res.json({ success: true, order: o });
});

app.delete("/orders/:id", (req, res) => {
  let list = readJSON(ORDERS_FILE);
  list = list.filter(x => String(x.id) !== req.params.id);
  writeJSON(ORDERS_FILE, list);
  res.json({ success: true });
});

/* ------------ REVIEWS ------------ */
app.get("/reviews", (req, res) => {
  res.json(readJSON(REVIEWS_FILE));
});

app.post("/reviews", (req, res) => {
  const list = readJSON(REVIEWS_FILE);
  const r = { id: Date.now(), ...req.body };
  list.push(r);
  writeJSON(REVIEWS_FILE, list);
  res.json({ success: true });
});

/* ------------ ADMIN LOGIN ------------ */
app.post("/admin/login", (req, res) => {
  if (req.body.password === "123456") {
    return res.json({ token: "superAdminToken" });
  }
  return res.status(401).json({ message: "Wrong password" });
});

/* ------------ RECEIPT SAVE/FETCH ------------ */

// Folder = "receipt"
const RECEIPT_DIR = path.join(__dirname, "receipt");

if (!fs.existsSync(RECEIPT_DIR)) {
  fs.mkdirSync(RECEIPT_DIR);
}

// Save receipt
app.post("/save-receipt", (req, res) => {
  const { id, html } = req.body;

  if (!id || !html) {
    return res.status(400).json({ error: "Missing fields" });
  }

  const filePath = path.join(RECEIPT_DIR, `${id}.html`);

  fs.writeFile(filePath, html, (err) => {
    if (err) {
      return res.status(500).json({ error: "Failed to save receipt" });
    }
    res.json({ success: true });
  });
});

// Fetch receipt
app.get("/receipt/:id", (req, res) => {
  const filePath = path.join(RECEIPT_DIR, `${req.params.id}.html`);

  if (!fs.existsSync(filePath)) {
    return res.json({ receiptHtml: null });
  }

  const html = fs.readFileSync(filePath, "utf8");
  res.json({ receiptHtml: html });
});

/* ------------ START SERVER ------------ */
app.listen(5000, () => console.log("Backend running on port 5000"));
