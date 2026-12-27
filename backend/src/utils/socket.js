const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const Table = require("../models/Table.model");

let io;

const isStaff = (token) => {
  if (process.env.AUTH_OFF === "true") return true; // TESTING ONLY
  try {
    return ["admin", "kitchen"].includes(jwt.verify(token, process.env.JWT_SECRET).role);
  } catch {
    return false;
  }
};

const initSocket = (server) => {
  io = new Server(server, { cors: { origin: "*" } });

  io.on("connection", (socket) => {
    socket.on("staff:join", (token) => {
      if (isStaff(token)) socket.join("staff");
    });

    socket.on("table:join", async (qrToken) => {
      const table = await Table.findOne({ qrToken: String(qrToken) });
      if (table?.isOpen) socket.join(`session:${table.sessionId}`);
    });
  });
};

const emitOrder = (event, order) => {
  io?.to("staff").to(`session:${order.sessionId}`).emit(event, order);
};

module.exports = { initSocket, emitOrder };