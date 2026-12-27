const Order = require("../models/Order.model");
const Table = require("../models/Table.model");
const Menu = require("../models/Menu.model");
const { emitOrder } = require("../utils/socket");

const createOrder = async (req, res) => {
  const { qrToken, items } = req.body || {};

  if (typeof qrToken !== "string" || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: "qrToken and items are required" });
  }
  if (!items.every((i) => Number.isInteger(i?.qty) && i.qty >= 1 && i.qty <= 50)) {
    return res.status(400).json({ message: "qty must be between 1 and 50" });
  }

  const table = await Table.findOne({ qrToken });
  if (!table) return res.status(404).json({ message: "Table not found" });
  if (!table.isOpen) return res.status(403).json({ message: "Table is closed" });

  const menu = await Menu.find({ _id: { $in: items.map((i) => i.menuItemId) } });
  const byId = new Map(menu.map((m) => [m.id, m]));

  const orderItems = [];
  for (const i of items) {
    const m = byId.get(i.menuItemId);
    if (!m || !m.isAvailable) {
      return res.status(400).json({ message: "An item is not available" });
    }
    orderItems.push({ name: m.name, price: m.price, qty: i.qty, note: i.note });
  }

  const total = orderItems.reduce((sum, i) => sum + i.price * i.qty, 0);

  const order = await Order.create({
    tableId: table._id,
    sessionId: table.sessionId,
    items: orderItems,
    total,
  });

  emitOrder("order:new", order);
  res.status(201).json(order);
};

// Customer: apni table k current session k orders
const getTableOrders = async (req, res) => {
  const table = await Table.findOne({ qrToken: req.params.token });
  if (!table) return res.status(404).json({ message: "Table not found" });
  if (!table.isOpen) return res.json([]);
  res.json(await Order.find({ sessionId: table.sessionId }).sort({ createdAt: -1 }));
};

// Kitchen: sab orders
const getOrders = async (req, res) => {
  const filter = req.query.status ? { status: String(req.query.status) } : {};
  res.json(await Order.find(filter).populate("tableId", "number").sort({ createdAt: -1 }));
};

const updateStatus = async (req, res) => {
  const previous = { Preparing: "New", Ready: "Preparing", Served: "Ready" };
  const { status } = req.body || {};
  if (!Object.hasOwn(previous, status)) {
    return res.status(400).json({ message: "Status must be Preparing, Ready or Served" });
  }

  const order = await Order.findOneAndUpdate(
    { _id: req.params.id, status: previous[status] },
    { status },
    { returnDocument: "after" }
  );
  if (!order) {
    return res.status(409).json({ message: `Order not found or not in ${previous[status]}` });
  }
  emitOrder("order:updated", order);
  res.json(order);
};

module.exports = { createOrder, getTableOrders, getOrders, updateStatus };