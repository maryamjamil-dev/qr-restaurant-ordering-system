const Category = require("../models/Category.model");

const getCategories = async (req, res) => {
  res.json(await Category.find().sort({ name: 1 }));
};

const createCategory = async (req, res) => {
  const category = await Category.create({ name: req.body?.name });
  res.status(201).json(category);
};

const updateCategory = async (req, res) => {
  const category = await Category.findByIdAndUpdate(
    req.params.id,
    { name: req.body?.name },
    { returnDocument: "after", runValidators: true }
  );
  if (!category) return res.status(404).json({ message: "Category not found" });
  res.json(category);
};

const deleteCategory = async (req, res) => {
  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) return res.status(404).json({ message: "Category not found" });
  res.json({ message: "Category deleted" });
};

module.exports = { getCategories, createCategory, updateCategory, deleteCategory };