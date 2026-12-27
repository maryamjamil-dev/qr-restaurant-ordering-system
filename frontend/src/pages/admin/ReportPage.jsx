import { useEffect, useState } from "react";
import api from "../../api/api";
import AdminNav from "../../components/AdminNav";

export default function ReportPage() {
  const [date, setDate] = useState(() => new Date().toLocaleDateString("en-CA"));
  const [report, setReport] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setReport(null);
    setError("");
    api.get("/reports/daily", { params: { date } })
      .then((res) => setReport(res.data))
      .catch(() => setError("Could not load the report"));
  }, [date]);

  return (
    <main className="min-h-screen pb-10">
      <AdminNav />
      <div className="mx-auto max-w-4xl space-y-4 p-4">
        <input type="date" value={date} onChange={(e) => e.target.value && setDate(e.target.value)}
          className="rounded-xl border bg-white p-3" />
        {error && <p className="text-danger">{error}</p>}
        {report && (
          <>
            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="rounded-2xl bg-white p-5 shadow">
                <p className="text-3xl font-extrabold text-primary">{report.totalOrders}</p>
                <p>Served orders</p>
              </div>
              <div className="rounded-2xl bg-white p-5 shadow">
                <p className="text-3xl font-extrabold text-primary">Rs. {report.totalSales}</p>
                <p>Total sales</p>
              </div>
            </div>
            <div className="rounded-2xl bg-white p-4 shadow">
              <h2 className="mb-2 font-bold">Items sold</h2>
              {report.items.length === 0 && <p>No sales on this date</p>}
              {report.items.map((i) => (
                <div key={i.name} className="flex justify-between border-b py-2">
                  <span>{i.qty} × {i.name}</span>
                  <span>Rs. {i.sales}</span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}