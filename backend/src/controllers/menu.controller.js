const Menu = require("../models/Menu.model");
const Category = require("../models/Category.model");

const FIELDS = ["name", "description", "price", "image", "categoryId", "isAvailable"];
const pick = (body = {}) =>
  Object.fromEntries(FIELDS.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]));

const getMenu = async (req, res) => {
  const { category, search } = req.query;
  const filter = {};
  if (category) filter.categoryId = category;
  if (search) {
    const safe = String(search).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.name = { $regex: safe, $options: "i" };
  }
  res.json(await Menu.find(filter).populate("categoryId", "name").sort({ name: 1 }));
};

const createItem = async (req, res) => {
  const data = pick(req.body);
  if (data.categoryId && !(await Category.findById(data.categoryId))) {
    return res.status(404).json({ message: "Category not found" });
  }
  res.status(201).json(await Menu.create(data));
};

const updateItem = async (req, res) => {
  const data = pick(req.body);
  if (data.categoryId && !(await Category.findById(data.categoryId))) {
    return res.status(404).json({ message: "Category not found" });
  }
  const item = await Menu.findByIdAndUpdate(req.params.id, data, {
    returnDocument: "after",
    runValidators: true,
  });
  if (!item) return res.status(404).json({ message: "Item not found" });
  res.json(item);
};

const deleteItem = async (req, res) => {
  const item = await Menu.findByIdAndDelete(req.params.id);
  if (!item) return res.status(404).json({ message: "Item not found" });
  res.json({ message: "Item deleted" });
};

module.exports = { getMenu, createItem, updateItem, deleteItem };