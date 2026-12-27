import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import api from "../../api/api";
import { createSocket } from "../../api/socket";

const columns = [
  { status: "New", next: "Preparing", button: "Start preparing", color: "bg-blue-600 text-white" },
  { status: "Preparing", next: "Ready", button: "Mark ready", color: "bg-accent text-brown" },
  { status: "Ready", next: "Served", button: "Mark served", color: "bg-green-700 text-white" },
];

export default function KitchenPage() {
  const [orders, setOrders] = useState([]);
  const [tables, setTables] = useState([]);
  const [error, setError] = useState("");
  const [soundOn, setSoundOn] = useState(false);
  const audio = useRef(null);
  const navigate = useNavigate();

  const load = async () => {
    try {
      const [o, t] = await Promise.all([api.get("/orders"), api.get("/tables")]);
      setOrders(o.data);
      setTables(t.data);
    } catch {
      setError("Could not load orders");
    }
  };

  const beep = () => {
    const ctx = audio.current;
    if (!ctx) return;
    [0, 0.25, 0.5].forEach((delay) => {
      const tone = ctx.createOscillator();
      tone.frequency.value = 880;
      tone.connect(ctx.destination);
      tone.start(ctx.currentTime + delay);
      tone.stop(ctx.currentTime + delay + 0.15);
    });
  };

  const enableSound = () => {
    audio.current = new AudioContext();
    setSoundOn(true);
    beep();
  };

  useEffect(() => {
    const socket = createSocket();
    socket.on("connect", () => {
      socket.emit("staff:join", localStorage.getItem("token"));
      load();
    });
    socket.on("order:new", () => { beep(); load(); });
    socket.on("order:updated", load);
    load();
    return () => socket.disconnect();
  }, []);

  const run = async (action) => {
    try {
      setError("");
      await action();
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    }
    load();
  };

  const toggleTable = (table) => {
    if (table.isOpen && !window.confirm(`Close table ${table.number}?`)) return;
    run(() => api.patch(`/tables/${table._id}/session`, { isOpen: !table.isOpen }));
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-cream via-orange-100 to-amber-100 p-4 text-brown">
      <header className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-primary to-accent p-4 text-white shadow-lg">
        <h1 className="text-2xl font-extrabold">👨‍🍳 Kitchen</h1>
        <div className="flex gap-2">
          <button onClick={enableSound} className="cursor-pointer rounded-full border border-white px-4 py-2">
            {soundOn ? "🔔 Sound on" : "🔕 Enable sound"}
          </button>
          <button onClick={() => { localStorage.clear(); navigate("/login"); }}
            className="cursor-pointer rounded-full bg-white px-4 py-2 font-bold text-primary">
            🚪 Logout
          </button>
        </div>
      </header>

      {error && <p className="mb-3 rounded-xl bg-danger p-3 text-white">{error}</p>}

      <section className="mb-5 flex flex-wrap gap-2">
        {tables.map((t) => (
          <button key={t._id} onClick={() => toggleTable(t)}
            className={`cursor-pointer rounded-xl px-4 py-2 font-semibold text-white shadow ${t.isOpen ? "bg-green-700" : "bg-gray-500"}`}>
            Table {t.number}: {t.isOpen ? "Open" : "Closed"}
          </button>
        ))}
      </section>

      <div className="grid items-start gap-4 md:grid-cols-3">
        {columns.map((column) => {
          const list = orders.filter((o) => o.status === column.status).reverse();
          return (
            <section key={column.status} className="rounded-2xl bg-white/70 p-3 shadow-md">
              <h2 className={`mb-3 rounded-xl p-2 text-center font-bold ${column.color}`}>
                {column.status} ({list.length})
              </h2>
              {list.length === 0 && <p className="py-4 text-center text-sm opacity-50">No orders</p>}
              {list.map((order) => (
                <motion.article key={order._id} layout initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }} className="mb-3 rounded-xl border border-accent/30 bg-white p-4 shadow">
                  <div className="flex justify-between font-bold">
                    <span>Table {order.tableId?.number}</span>
                    <span>{new Date(order.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                  </div>
                  {order.items.map((item, index) => (
                    <div key={index} className="mt-2">
                      <p>{item.qty} × {item.name}</p>
                      {item.note && <p className="text-sm text-danger">📝 {item.note}</p>}
                    </div>
                  ))}
                  <button onClick={() => run(() => api.patch(`/orders/${order._id}/status`, { status: column.next }))}
                    className={`mt-3 w-full cursor-pointer rounded-lg p-2 font-bold ${column.color}`}>
                    {column.button}
                  </button>
                </motion.article>
              ))}
            </section>
          );
        })}
      </div>
    </main>
  );
}