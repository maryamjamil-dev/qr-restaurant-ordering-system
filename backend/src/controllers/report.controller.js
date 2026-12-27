const Order = require("../models/Order.model");

const getDailyReport = async (req, res) => {
  // date na ho to aaj ki date (Pakistan time)
  const today = new Date(Date.now() + 5 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const date = String(req.query.date || today);

  const start = new Date(`${date}T00:00:00+05:00`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(start.getTime())) {
    return res.status(400).json({ message: "Date must be YYYY-MM-DD" });
  }
  const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);

  const orders = await Order.find({ status: "Served", createdAt: { $gte: start, $lt: end } });

  const totalSales = orders.reduce((sum, o) => sum + o.total, 0);

  const items = new Map();
  for (const order of orders) {
    for (const i of order.items) {
      const row = items.get(i.name) || { name: i.name, qty: 0, sales: 0 };
      row.qty += i.qty;
      row.sales += i.price * i.qty;
      items.set(i.name, row);
    }
  }

  res.json({
    date,
    totalOrders: orders.length,
    totalSales,
    items: [...items.values()].sort((a, b) => b.qty - a.qty),
  });
};

module.exports = { getDailyReport };