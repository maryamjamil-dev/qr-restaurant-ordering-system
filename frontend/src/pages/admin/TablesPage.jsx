import { useEffect, useState } from "react";
import QRCode from "qrcode";
import api from "../../api/api";
import AdminNav from "../../components/AdminNav";

export default function TablesPage() {
  const [tables, setTables] = useState([]);
  const [number, setNumber] = useState("");
  const [error, setError] = useState("");

  const load = async () => {
    const { data } = await api.get("/tables");
    const withQr = await Promise.all(
      data.map(async (t) => {
        const url = `${window.location.origin}/table/${t.qrToken}`;
        return { ...t, url, qr: await QRCode.toDataURL(url, { width: 400 }) };
      })
    );
    setTables(withQr);
  };

  useEffect(() => {
    load().catch(() => setError("Could not load tables"));
  }, []);

  const run = async (action) => {
    try {
      setError("");
      await action();
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    }
  };

  const addTable = (e) => {
    e.preventDefault();
    run(async () => {
      await api.post("/tables", { number: Number(number) });
      setNumber("");
    });
  };

  return (
    <main className="min-h-screen pb-10">
      <AdminNav />
      <div className="mx-auto max-w-4xl space-y-4 p-4">
        <form onSubmit={addTable} className="flex gap-3 rounded-2xl bg-white p-4 shadow">
          <input type="number" min="1" required placeholder="Table number" value={number}
            onChange={(e) => setNumber(e.target.value)} className="flex-1 rounded-xl border p-3" />
          <button className="cursor-pointer rounded-xl bg-primary px-5 font-semibold text-white">➕ Add table</button>
        </form>
        {error && <p className="rounded-xl bg-danger p-3 text-white">{error}</p>}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tables.map((t) => (
            <div key={t._id} className="rounded-2xl bg-white p-4 text-center shadow">
              <h2 className="text-xl font-bold">Table {t.number}</h2>
              <img src={t.qr} alt={`QR for table ${t.number}`} className="mx-auto w-40" />
              <button onClick={() => run(() => api.patch(`/tables/${t._id}/session`, { isOpen: !t.isOpen }))}
                className={`w-full cursor-pointer rounded-xl p-2 font-semibold text-white ${t.isOpen ? "bg-green-700" : "bg-gray-500"}`}>
                {t.isOpen ? "Open (tap to close)" : "Closed (tap to open)"}
              </button>
              <div className="mt-2 flex justify-center gap-4 text-sm font-semibold text-primary">
                <a href={t.qr} download={`table-${t.number}-qr.png`}>⬇ Download QR</a>
                <a href={t.url} target="_blank" rel="noreferrer">Open menu</a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}