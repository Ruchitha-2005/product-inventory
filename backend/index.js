const express = require("express");
const fs = require("fs");
const cors = require("cors");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());

const FILE_PATH = path.join(__dirname, "products.json");

// ✅ Utility: Read & Write File
const readData = () => {
  try {
    const data = fs.readFileSync(FILE_PATH, "utf-8");
    return JSON.parse(data);
  } catch (err) {
    fs.writeFileSync(FILE_PATH, "[]");
    return [];
  }
};

const writeData = (data) => {
  fs.writeFileSync(FILE_PATH, JSON.stringify(data, null, 2));
};

// ✅ GET all products
app.get("/products", (req, res) => {
  const products = readData();
  res.json(products);
});

// ✅ GET only in-stock products
app.get("/products/instock", (req, res) => {
  const products = readData();
  const inStockProducts = products.filter((p) => p.inStock);
  res.json(inStockProducts);
});

// ✅ POST new product
app.post("/products", (req, res) => {
  const { name, price, inStock } = req.body;

  if (!name || price == null || typeof inStock !== "boolean") {
    return res.status(400).json({ message: "Invalid input fields" });
  }

  const products = readData();
  const newProduct = {
    id: products.length ? products[products.length - 1].id + 1 : 1,
    name,
    price,
    inStock,
  };

  products.push(newProduct);
  writeData(products);
  res.status(201).json(newProduct);
});

// ✅ PUT (update product)
app.put("/products/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const { name, price, inStock } = req.body;

  const products = readData();
  const index = products.findIndex((p) => p.id === id);

  if (index === -1) return res.status(404).json({ message: "Product not found" });

  products[index] = { ...products[index], name, price, inStock };
  writeData(products);
  res.json({ message: "Product updated", product: products[index] });
});

// ✅ DELETE product
app.delete("/products/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const products = readData();
  const index = products.findIndex((p) => p.id === id);

  if (index === -1) return res.status(404).json({ message: "Product not found" });

  products.splice(index, 1);
  writeData(products);
  res.json({ message: "Product deleted successfully" });
});

// ✅ Start Server
app.listen(4000, () => console.log("🚀 Server running on http://localhost:4000"));
