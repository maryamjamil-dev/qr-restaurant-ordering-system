const mongoose = require("mongoose");

const itemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    price: { type: Number, required: true },
    qty: { type: Number, required: true, min: 1 },
    note: { type: String, default: "", maxlength: 200 },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    tableId: { type: mongoose.Schema.Types.ObjectId, ref: "Table", required: true },
    sessionId: { type: String, required: true },
    items: [itemSchema],
    total: { type: Number, required: true },
    status: { type: String, enum: ["New", "Preparing", "Ready", "Served"], default: "New" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", orderSchema);