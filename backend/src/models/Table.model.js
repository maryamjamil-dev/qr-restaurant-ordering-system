const mongoose = require("mongoose");

const tableSchema = new mongoose.Schema(
  {
    number: { type: Number, required: true, unique: true, min: 1 },
    qrToken: { type: String, required: true, unique: true },
    isOpen: { type: Boolean, default: false },
    sessionId: { type: String, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Table", tableSchema);