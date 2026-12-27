import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import api from "../api/api";

const foods = ["🍔", "🍕", "🍟", "🥤", "🍨", "🥪", "🍢", "🍩"];

export default function LoginPage() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { data } = await api.post("/auth/login", form);
      localStorage.setItem("token", data.token);
      localStorage.setItem("role", data.user.role);
      navigate(data.user.role === "admin" ? "/admin" : "/kitchen");
    } catch (err) {
      setError(err.response?.data?.message || "Could not connect to the server");
    } finally {
      setLoading(false);
    }
  };

  const input =
    "w-full rounded-xl border border-accent/40 bg-white p-3 outline-none transition focus:ring-2 focus:ring-primary";

  return (
    <motion.main
      className="relative flex min-h-screen items-center justify-center overflow-hidden p-4"
      style={{
        backgroundImage: "linear-gradient(-45deg, #c2410c, #f59e0b, #b91c1c, #ea580c)",
        backgroundSize: "400% 400%",
      }}
      animate={{ backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"] }}
      transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
    >
      {foods.map((food, i) => (
        <motion.span
          key={food}
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 select-none text-5xl opacity-40"
          style={{ left: `${5 + i * 12}%` }}
          initial={{ y: 100 }}
          animate={{ y: "-110vh", rotate: 360 }}
          transition={{ duration: 10 + (i % 4) * 2, delay: i * 0.8, repeat: Infinity, ease: "linear" }}
        >
          {food}
        </motion.span>
      ))}

      <motion.form
        onSubmit={submit}
        initial={{ opacity: 0, y: 60, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", duration: 0.8 }}
        className="relative w-full max-w-sm space-y-4 rounded-3xl bg-white/90 p-8 shadow-2xl backdrop-blur"
      >
        <p className="text-center text-6xl">👨‍🍳</p>
        <div className="text-center">
          <h1 className="text-3xl font-extrabold text-primary">Welcome Back</h1>
          <p className="text-sm opacity-60">Staff sign in</p>
        </div>

        <input className={input} type="email" placeholder="Email" required
          value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <input className={input} type="password" placeholder="Password" required
          value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />

        {error && <p className="text-center text-danger">{error}</p>}

        <button disabled={loading}
          className="w-full cursor-pointer rounded-xl bg-primary p-3 font-semibold text-white disabled:opacity-60">
          {loading ? "Signing in..." : "Login"}
        </button>
      </motion.form>
    </motion.main>
  );
}