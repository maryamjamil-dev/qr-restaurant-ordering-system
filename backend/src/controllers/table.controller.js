const crypto = require("crypto");
const QRCode = require("qrcode");
const Table = require("../models/Table.model");

const getTables = async (req, res) => {
  res.json(await Table.find().sort({ number: 1 }));
};

const createTable = async (req, res) => {
  const table = await Table.create({
    number: req.body?.number,
    qrToken: crypto.randomBytes(16).toString("hex"),
  });

  const base = process.env.CLIENT_URL || "http://localhost:5173";
  const url = `${base}/table/${table.qrToken}`;
  const qrImage = await QRCode.toDataURL(url);

  res.status(201).json({ table, url, qrImage });
};

const getByToken = async (req, res) => {
  const table = await Table.findOne({ qrToken: req.params.token });
  if (!table) return res.status(404).json({ message: "Table not found" });
  res.json({ id: table._id, number: table.number, isOpen: table.isOpen });
};

const setSession = async (req, res) => {
  const { isOpen } = req.body || {};
  if (typeof isOpen !== "boolean") {
    return res.status(400).json({ message: "isOpen must be true or false" });
  }

  const table = await Table.findById(req.params.id);
  if (!table) return res.status(404).json({ message: "Table not found" });

  if (!isOpen) table.sessionId = null;
  else if (!table.isOpen) table.sessionId = crypto.randomUUID();
  table.isOpen = isOpen;
  await table.save();

  res.json(table);
};

module.exports = { getTables, createTable, getByToken, setSession };