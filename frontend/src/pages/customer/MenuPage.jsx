import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import api from "../../api/api";
import Cart from "../../components/Cart";
import Footer from "../../components/Footer";

const icons = {
  burgers: "🍔", pizza: "🍕", sandwiches: "🥪", bbq: "🍢",
  sides: "🍟", drinks: "🥤", dessert: "🍨",
};
const iconFor = (name) => icons[name?.toLowerCase()] || "🍽️";

export default function MenuPage() {
  const { token } = useParams();
  const [table, setTable] = useState(null);
  const [categories, setCategories] = useState([]);
  const [items, setItems] = useState([]);
  const [category, setCategory] = useState("");
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [showCart, setShowCart] = useState(false);
  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(`cart-${token}`)) || {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    localStorage.setItem(`cart-${token}`, JSON.stringify(cart));
  }, [cart, token]);

  useEffect(() => {
    Promise.all([api.get(`/tables/${token}`), api.get("/categories"), api.get("/menu")])
      .then(([t, c, m]) => {
        setTable(t.data);
        setCategories(c.data);
        setItems(m.data);
      })
      .catch((e) => setError(e.response?.data?.message || "Could not connect to the server"));
  }, [token]);

  const change = (id, update) =>
    setCart((old) => {
      const next = { ...old, [id]: { qty: 0, note: "", ...old[id], ...update } };
      if (next[id].qty < 1) delete next[id];
      else if (next[id].qty > 50) next[id].qty = 50;
      return next;
    });

  if (error) return <p className="p-10 text-center text-danger">⚠️ {error}</p>;

  if (!table)
    return (
      <div className="mx-auto max-w-5xl animate-pulse space-y-4 p-4">
        <div className="h-48 rounded-3xl bg-accent/30" />
        <div className="h-32 rounded-3xl bg-white" />
        <div className="h-32 rounded-3xl bg-white" />
      </div>
    );

  const countIn = (id) => items.filter((i) => i.categoryId?._id === id).length;
  const tabs = [{ _id: "", name: "All" }, ...categories.filter((c) => countIn(c._id) > 0)];
  const visible = items.filter(
    (i) =>
      (!category || i.categoryId?._id === category) &&
      i.name.toLowerCase().includes(search.trim().toLowerCase())
  );
  const lines = items.filter((i) => cart[i._id] && i.isAvailable);
  const count = lines.reduce((sum, i) => sum + cart[i._id].qty, 0);
  const total = lines.reduce((sum, i) => sum + i.price * cart[i._id].qty, 0);

  return (
    <main className="flex min-h-screen flex-col">
      <header className="relative overflow-hidden bg-gradient-to-br from-primary to-accent px-5 pb-16 pt-8 text-white">
        <motion.span
          className="absolute right-6 top-6 text-7xl opacity-30 md:right-24 md:text-9xl"
          animate={{ y: [0, -14, 0], rotate: [0, 8, 0] }}
          transition={{ duration: 4, repeat: Infinity }}
        >
          🍔
        </motion.span>
        <motion.div
          className="relative mx-auto max-w-5xl"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <span className="rounded-full bg-white/20 px-4 py-1 text-sm">📍 Table {table.number}</span>
          <Link to={`/table/${token}/orders`} className="ml-2 rounded-full bg-white px-4 py-1 text-sm font-bold text-primary">
          📋 My Orders
            </Link>
          <h1 className="mt-4 text-3xl font-extrabold md:text-5xl">What are you craving today?</h1>
          <p className="mt-2 text-white/90">
            {table.isOpen ? "Freshly made and served right to your table" : "This table is currently closed"}
          </p>
        </motion.div>
      </header>

      <div className="relative mx-auto -mt-7 max-w-2xl px-4">
        <input
          className="w-full rounded-full bg-white px-6 py-4 shadow-xl outline-none focus:ring-2 focus:ring-primary"
          placeholder="🔍 Search for food or drinks..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <nav className="sticky top-0 z-10 bg-cream/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl gap-2 overflow-x-auto px-4 py-4 [scrollbar-width:none] md:flex-wrap md:justify-center">
          {tabs.map((c) => (
            <button
              key={c._id}
              onClick={() => setCategory(c._id)}
              className={`relative shrink-0 cursor-pointer rounded-full px-5 py-2 font-semibold shadow-sm ${
                category === c._id ? "text-white" : "bg-white"
              }`}
            >
              {category === c._id && (
                <motion.span layoutId="activeTab" className="absolute inset-0 rounded-full bg-primary" />
              )}
              <span className="relative">
                {c._id ? iconFor(c.name) : "✨"} {c.name}
              </span>
            </button>
          ))}
        </div>
      </nav>

      <section className="mx-auto grid max-w-5xl gap-4 px-4 pt-2 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {visible.map((item, index) => (
            <motion.article
              key={item._id}
              layout
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ delay: index * 0.05 }}
              whileHover={{ y: -6 }}
              className={`overflow-hidden rounded-3xl bg-white shadow-md hover:shadow-xl ${
                item.isAvailable ? "" : "opacity-60 grayscale"
              }`}
            >
              <div className="flex h-36 items-center justify-center bg-gradient-to-br from-accent/20 to-primary/10 text-7xl">
                {item.image ? (
                  <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                ) : (
                  iconFor(item.categoryId?.name)
                )}
              </div>
              <div className="p-4">
                <h2 className="text-lg font-bold">{item.name}</h2>
                <p className="line-clamp-2 min-h-10 text-sm opacity-60">
                  {item.description || `Delicious ${item.name}, made fresh for you`}
                </p>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-xl font-extrabold text-primary">Rs. {item.price}</span>
                  {item.isAvailable && table.isOpen && (
                    <motion.button
                      whileTap={{ scale: 0.8 }}
                      onClick={() => change(item._id, { qty: (cart[item._id]?.qty || 0) + 1 })}
                      className="cursor-pointer rounded-full bg-primary px-4 py-2 text-sm font-bold text-white"
                    >
                      + Add {cart[item._id] ? `(${cart[item._id].qty})` : ""}
                    </motion.button>
                  )}
                  {!item.isAvailable && (
                    <span className="rounded-full bg-danger px-3 py-1 text-xs text-white">✖ Sold out</span>
                  )}
                </div>
              </div>
            </motion.article>
          ))}
        </AnimatePresence>
      </section>

      {visible.length === 0 && (
        <div className="py-12 text-center">
          <p className="text-6xl">🍽️</p>
          <p className="mt-3 font-semibold">No items found</p>
          <button
            onClick={() => { setCategory(""); setSearch(""); }}
            className="mt-4 cursor-pointer rounded-full bg-primary px-6 py-2 text-white"
          >
            View full menu
          </button>
        </div>
      )}

      {count > 0 && !showCart && (
        <motion.button
          key={count}
          initial={{ scale: 0.9 }}
          animate={{ scale: 1 }}
          onClick={() => setShowCart(true)}
          className="fixed inset-x-4 bottom-4 z-20 mx-auto flex max-w-md cursor-pointer justify-between rounded-full bg-brown px-6 py-4 font-bold text-white shadow-2xl"
        >
          <span>🛒 {count} items</span>
          <span>View cart · Rs. {total}</span>
        </motion.button>
      )}

      {showCart && (
        <Cart token={token} table={table} lines={lines} cart={cart} total={total}
          change={change} clear={() => setCart({})} close={() => setShowCart(false)} />
      )}
      <Footer/>
    </main>
  );
}