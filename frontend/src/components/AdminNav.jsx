import { NavLink, useNavigate } from "react-router-dom";

const links = [["/admin", "🍔 Menu"], ["/admin/tables", "🪑 Tables"], ["/admin/report", "📊 Sales"]];

export default function AdminNav() {
  const navigate = useNavigate();
  return (
    <header className="bg-primary text-white shadow">
      <div className="mx-auto flex max-w-4xl items-center justify-between p-4">
        <h1 className="text-xl font-bold">🍽️ Restaurant Admin</h1>
        <button onClick={() => { localStorage.clear(); navigate("/login"); }}
          className="cursor-pointer rounded-full bg-white px-5 py-2 font-bold text-primary">
          🚪 Logout
        </button>
      </div>
      <nav className="mx-auto flex max-w-4xl gap-2 px-4 pb-3">
        {links.map(([to, label]) => (
          <NavLink key={to} to={to} end
            className={({ isActive }) => `rounded-full px-4 py-2 font-semibold ${isActive ? "bg-white text-primary" : "bg-white/20"}`}>
            {label}
          </NavLink>
        ))}
      </nav>
    </header>
  );
}