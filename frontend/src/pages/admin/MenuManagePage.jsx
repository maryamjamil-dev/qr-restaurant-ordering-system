import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import AdminNav from "../../components/AdminNav";
import api from "../../api/api";

const CLOUD_NAME = "p04ap0dz";
const UPLOAD_PRESET = "t7crk87o";

const empty = { name: "", description: "", price: "", image: "", categoryId: "" };
const input = "mt-1 w-full rounded-xl border border-gray-300 bg-white p-3 outline-none focus:ring-2 focus:ring-primary";
const button = "cursor-pointer rounded-xl bg-primary px-5 py-3 font-semibold text-white disabled:opacity-50";

export default function MenuManagePage() {
  const [categories, setCategories] = useState([]);
  const [items, setItems] = useState([]);
  const [tab, setTab] = useState("items");
  const [categoryName, setCategoryName] = useState("");
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [uploading, setUploading] = useState(false);
  const navigate = useNavigate();

  const load = async () => {
    const [c, m] = await Promise.all([api.get("/categories"), api.get("/menu")]);
    setCategories(c.data);
    setItems(m.data);
  };

  useEffect(() => {
    load().catch(() => setError("Could not load the menu"));
  }, []);

  const run = async (action, message) => {
    try {
      setError("");
      setNotice("");
      await action();
      await load();
      setNotice(message);
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    }
  };

  const logout = () => {
    localStorage.clear();
    navigate("/login");
  };

  const openForm = (item) => {
    setError("");
    if (!item && categories.length === 0) {
      setTab("categories");
      return setError("Please add a category first");
    }
    setEditId(item?._id || null);
    setForm(
      item
        ? {
            name: item.name, description: item.description, price: item.price,
            image: item.image, categoryId: item.categoryId?._id || "",
          }
        : empty
    );
    setOpen(true);
  };

  const saveItem = (e) => {
    e.preventDefault();
    run(async () => {
      const body = { ...form, price: Number(form.price) };
      if (editId) await api.put(`/menu/${editId}`, body);
      else await api.post("/menu", body);
      setOpen(false);
    }, editId ? "Item updated" : "Item added");
  };

  const addCategory = (e) => {
    e.preventDefault();
    run(async () => {
      await api.post("/categories", { name: categoryName });
      setCategoryName("");
    }, "Category added");
  };

  const uploadImage = async (e) => {
    const picker = e.target;
    const file = picker.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      picker.value = "";
      return setError("Image must be smaller than 2 MB");
    }
    setUploading(true);
    setError("");
    try {
      const data = new FormData();
      data.append("file", file);
      data.append("upload_preset", UPLOAD_PRESET);
      const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
        method: "POST",
        body: data,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error?.message);
      setForm((f) => ({ ...f, image: json.secure_url }));
    } catch (err) {
      setError(err.message || "Image upload failed");
    } finally {
      setUploading(false);
      picker.value = "";
    }
  };

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const countIn = (id) => items.filter((i) => i.categoryId?._id === id).length;
  const visible = items.filter((i) => i.name.toLowerCase().includes(search.trim().toLowerCase()));

  return (
    <main className="min-h-screen pb-12">
      <AdminNav/>

      <div className="mx-auto max-w-4xl space-y-4 p-4">
        <div className="grid grid-cols-2 gap-2 rounded-2xl bg-white p-2 shadow">
          {[["items", `🍔 Menu Items (${items.length})`], ["categories", `📂 Categories (${categories.length})`]].map(
            ([key, label]) => (
              <button key={key} onClick={() => setTab(key)}
                className={`cursor-pointer rounded-xl py-3 font-bold ${tab === key ? "bg-primary text-white" : ""}`}>
                {label}
              </button>
            )
          )}
        </div>

        {tab === "items" ? (
          <>
            <div className="flex flex-col gap-3 sm:flex-row">
              <input className={input} placeholder="🔍 Search items..." value={search}
                onChange={(e) => setSearch(e.target.value)} />
              <button className={`${button} shrink-0`} onClick={() => openForm()}>➕ Add New Item</button>
            </div>

            {visible.map((i) => (
              <div key={i._id} className="flex flex-wrap items-center gap-4 rounded-2xl bg-white p-4 shadow">
                <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-xl bg-accent/20 text-3xl">
                  {i.image ? <img src={i.image} alt={i.name} className="h-full w-full object-cover" /> : "🍽️"}
                </div>
                <div className="flex-1">
                  <p className="text-lg font-bold">{i.name}</p>
                  <p className="text-sm opacity-60">Category: {i.categoryId?.name || "None"}</p>
                  <p className="font-bold text-primary">Rs. {i.price}</p>
                  <p className={`text-sm font-semibold ${i.isAvailable ? "text-green-700" : "text-danger"}`}>
                    {i.isAvailable ? "● In stock" : "● Sold out"}
                  </p>
                </div>
                <div className="flex w-full flex-wrap gap-2 sm:w-auto">
                  <button className="cursor-pointer rounded-lg border px-3 py-2"
                    onClick={() => run(() => api.put(`/menu/${i._id}`, { isAvailable: !i.isAvailable }), "Status updated")}>
                    {i.isAvailable ? "Mark sold out" : "Mark in stock"}
                  </button>
                  <button className="cursor-pointer rounded-lg border px-3 py-2" onClick={() => openForm(i)}>✏️ Edit</button>
                  <button className="cursor-pointer rounded-lg bg-danger px-3 py-2 text-white"
                    onClick={() => window.confirm(`Delete ${i.name}?`) && run(() => api.delete(`/menu/${i._id}`), "Item deleted")}>
                    🗑 Delete
                  </button>
                </div>
              </div>
            ))}
            {visible.length === 0 && <p className="py-8 text-center">No items found</p>}
          </>
        ) : (
          <>
            <form onSubmit={addCategory} className="flex items-end gap-3 rounded-2xl bg-white p-4 shadow">
              <label className="flex-1 font-semibold">
                New category name
                <input className={input} placeholder="e.g. Pizza" required value={categoryName}
                  onChange={(e) => setCategoryName(e.target.value)} />
              </label>
              <button className={button}>➕ Add</button>
            </form>

            {categories.map((c) => (
              <div key={c._id} className="flex items-center justify-between rounded-2xl bg-white p-4 shadow">
                <p className="font-bold">{c.name} <span className="font-normal opacity-60">({countIn(c._id)} items)</span></p>
                <button className="cursor-pointer text-danger"
                  onClick={() => {
                    if (countIn(c._id)) return setError("Delete or move this category's items first");
                    if (window.confirm(`Delete ${c.name}?`)) run(() => api.delete(`/categories/${c._id}`), "Category deleted");
                  }}>
                  🗑 Delete
                </button>
              </div>
            ))}
          </>
        )}
      </div>

      {open && (
        <div className="fixed inset-0 z-20 overflow-y-auto bg-black/60 p-4">
          <motion.form onSubmit={saveItem} initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
            className="mx-auto max-w-md space-y-3 rounded-3xl bg-white p-6">
            <h2 className="text-xl font-bold">{editId ? "Edit Item" : "Add New Item"}</h2>
            <label className="block font-semibold">Item name
              <input className={input} placeholder="e.g. Zinger Burger" required value={form.name} onChange={set("name")} />
            </label>
            <label className="block font-semibold">Description
              <input className={input} placeholder="e.g. Crispy chicken burger" value={form.description} onChange={set("description")} />
            </label>
            <label className="block font-semibold">Price (Rs.)
              <input className={input} type="number" min="0" placeholder="e.g. 450" required value={form.price} onChange={set("price")} />
            </label>
            <label className="block font-semibold">Category
              <select className={input} required value={form.categoryId} onChange={set("categoryId")}>
                <option value="">Select category</option>
                {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </label>
            <label className="block cursor-pointer rounded-xl border-2 border-dashed border-accent p-4 text-center">
              {form.image && <img src={form.image} alt="Preview" className="mb-2 h-36 w-full rounded-lg object-cover" />}
              {uploading ? "⏳ Uploading..." : form.image ? "📷 Change image" : "📷 Upload image"}
              <input type="file" accept="image/*" className="hidden" onChange={uploadImage} disabled={uploading} />
            </label>
            <div className="flex gap-3">
              <button type="button" className="flex-1 cursor-pointer rounded-xl border py-3" onClick={() => setOpen(false)}>Cancel</button>
              <button className={`${button} flex-1`} disabled={uploading}>Save</button>
            </div>
          </motion.form>
        </div>
      )}

      {(error || notice) && (
        <button onClick={() => { setError(""); setNotice(""); }}
          className={`fixed inset-x-4 bottom-4 z-30 mx-auto max-w-md cursor-pointer rounded-xl p-3 text-white shadow-xl ${error ? "bg-danger" : "bg-green-700"}`}>
          {error || `✅ ${notice}`} ✕
        </button>
      )}
    </main>
  );
}