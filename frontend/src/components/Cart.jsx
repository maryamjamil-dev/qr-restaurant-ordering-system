import { useState } from "react";
import { motion } from "motion/react";
import api from "../api/api";

const RESTAURANT = "Gillani Royal Restaurant"; 
const round = "h-9 w-9 cursor-pointer rounded-full bg-accent/20 text-lg font-bold";
const dashed = "border-t-2 border-dashed border-gray-300";

function BillTable({ rows, total }) {
  return (
    <div className="font-mono text-sm">
      <table className="w-full">
        <thead>
          <tr className="border-b-2 border-dashed border-gray-300 text-left">
            <th className="py-2">Item</th>
            <th className="text-center">Qty</th>
            <th className="text-right">Rate</th>
            <th className="text-right">Amount</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, index) => (
            <tr key={index} className="align-top">
              <td className="py-1 pr-2">
                {r.name}
                {r.note && <span className="block text-xs opacity-60">* {r.note}</span>}
              </td>
              <td className="py-1 text-center">{r.qty}</td>
              <td className="py-1 text-right">{r.price}</td>
              <td className="py-1 text-right">{r.price * r.qty}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className={`mt-2 flex justify-between pt-3 text-lg font-bold ${dashed}`}>
        <span>TOTAL</span>
        <span>Rs. {total}</span>
      </div>
    </div>
  );
}

export default function Cart({ token, table, lines, cart, total, change, clear, close }) {
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [placed, setPlaced] = useState(null);

  const placeOrder = async () => {
    setSending(true);
    setError("");
    try {
      const { data } = await api.post("/orders", {
        qrToken: token,
        items: lines.map((i) => ({ menuItemId: i._id, qty: cart[i._id].qty, note: cart[i._id].note })),
      });
      setPlaced(data);
      clear();
    } catch (err) {
      setError(err.response?.data?.message || "Could not place the order");
    } finally {
      setSending(false);
    }
  };

  const rows = lines.map((i) => ({ name: i.name, price: i.price, ...cart[i._id] }));

  return (
    <div className="fixed inset-0 z-30 flex items-end justify-center bg-black/60">
      <motion.div initial={{ y: "100%" }} animate={{ y: 0 }}
        className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-2xl font-bold">{placed ? "✅ Order Placed" : "Your Order"}</h2>
          <button className="cursor-pointer text-xl" onClick={close}>✕</button>
        </div>

        {placed ? (
          <>
            <div className="rounded-xl border bg-cream p-4">
              <div className="pb-3 text-center font-mono">
                <p className="text-xl font-bold uppercase">{RESTAURANT}</p>
                <p className="text-xs"> ORDER RECEIPT </p>
              </div>
              <div className={`flex justify-between py-3 font-mono text-xs ${dashed}`}>
                <div>
                  <p>Order #: {placed._id.slice(-6).toUpperCase()}</p>
                  <p>Table: {table.number}</p>
                </div>
                <div className="text-right">
                  <p>{new Date(placed.createdAt).toLocaleDateString("en-GB")}</p>
                  <p>{new Date(placed.createdAt).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}</p>
                </div>
              </div>
              <div className={`pt-1 ${dashed}`}>
                <BillTable rows={placed.items} total={placed.total} />
              </div>
              <p className="mt-4 text-center font-mono text-xs">Thank you! Please visit again 🙏</p>
            </div>
            <button onClick={close} className="mt-4 w-full cursor-pointer rounded-xl bg-primary p-4 font-bold text-white">
              Back to menu
            </button>
          </>
        ) : lines.length === 0 ? (
          <p className="py-8 text-center">Your cart is empty</p>
        ) : (
          <>
            {lines.map((i) => (
              <div key={i._id} className="border-b py-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-bold">{i.name}</p>
                  <div className="flex items-center gap-3">
                    <button className={round} onClick={() => change(i._id, { qty: cart[i._id].qty - 1 })}>−</button>
                    <span className="font-bold">{cart[i._id].qty}</span>
                    <button className={round} onClick={() => change(i._id, { qty: cart[i._id].qty + 1 })}>+</button>
                  </div>
                </div>
                <input className="mt-2 w-full rounded-lg border p-2 text-sm" maxLength={200}
                  placeholder="Special note, e.g. extra mayo" value={cart[i._id].note}
                  onChange={(e) => change(i._id, { note: e.target.value })} />
              </div>
            ))}

            <div className="my-4 rounded-xl border bg-cream p-4">
              <p className="mb-1 text-center font-mono font-bold">BILL SUMMARY · TABLE {table.number}</p>
              <BillTable rows={rows} total={total} />
            </div>

            {error && <p className="mb-2 text-center text-danger">{error}</p>}
            <button onClick={placeOrder} disabled={sending || !table.isOpen}
              className="w-full cursor-pointer rounded-xl bg-primary p-4 font-bold text-white disabled:opacity-50">
              {sending ? "Sending..." : table.isOpen ? "Place Order" : "Table is closed"}
            </button>
          </>
        )}
      </motion.div>
    </div>
  );
}