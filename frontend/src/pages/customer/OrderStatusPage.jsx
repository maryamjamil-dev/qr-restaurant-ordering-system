import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "motion/react";
import api from "../../api/api";
import { createSocket } from "../../api/socket";

const steps = [
  ["New", "📝", "bg-blue-600 text-white"],
  ["Preparing", "👨‍🍳", "bg-accent text-brown"],
  ["Ready", "🔔", "bg-green-700 text-white"],
  ["Served", "✅", "bg-gray-600 text-white"],
];

export default function OrderStatusPage() {
  const { token } = useParams();
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = () =>
      api.get(`/orders/table/${token}`)
        .then((res) => { setOrders(res.data); setError(""); })
        .catch(() => setError("Could not load your orders"));

    const socket = createSocket();
    socket.on("connect", () => {
      socket.emit("table:join", token);
      load();
    });
    socket.on("order:new", load);
    socket.on("order:updated", load);
    load();

    return () => socket.disconnect();
  }, [token]);

  return (
    <main className="mx-auto min-h-screen max-w-md p-4">
      <Link to={`/table/${token}`} className="font-semibold text-primary">← Back to menu</Link>
      <h1 className="my-4 text-3xl font-extrabold">Your Orders</h1>
      {error && <p className="text-danger">{error}</p>}
      {!error && orders.length === 0 && <p className="py-10 text-center">🍽️ No orders yet</p>}

      {orders.map((order) => {
        const current = steps.findIndex(([name]) => name === order.status);
        const [, icon, color] = steps[current];
        return (
          <motion.section key={order._id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="mb-4 rounded-3xl bg-white p-5 shadow-md">
            <div className="flex items-center justify-between">
              <p className="font-bold">Order #{order._id.slice(-6).toUpperCase()}</p>
              <motion.span key={order.status} initial={{ scale: 0.5 }} animate={{ scale: 1 }}
                className={`rounded-full px-3 py-1 text-sm font-bold ${color}`}>
                {icon} {order.status}
              </motion.span>
            </div>

            <div className="my-4 h-3 overflow-hidden rounded-full bg-gray-200">
              <motion.div className="h-full rounded-full bg-primary"
                animate={{ width: `${((current + 1) / steps.length) * 100}%` }} />
            </div>
            <div className="mb-3 flex justify-between text-xs">
              {steps.map(([name], index) => (
                <span key={name} className={index <= current ? "font-bold text-primary" : "opacity-40"}>{name}</span>
              ))}
            </div>

            {order.items.map((item, index) => (
              <p key={index} className="flex justify-between text-sm">
                <span>{item.qty} × {item.name}</span>
                <span>Rs. {item.price * item.qty}</span>
              </p>
            ))}
            <p className="mt-2 flex justify-between border-t pt-2 font-bold">
              <span>Total</span>
              <span>Rs. {order.total}</span>
            </p>
          </motion.section>
        );
      })}
    </main>
  );
}