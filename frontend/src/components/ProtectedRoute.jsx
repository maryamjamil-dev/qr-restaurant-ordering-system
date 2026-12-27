import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ role, children }) {
  const allowed = [].concat(role);
  const ok = localStorage.getItem("token") && allowed.includes(localStorage.getItem("role"));
  return ok ? children : <Navigate to="/login" replace />;
}