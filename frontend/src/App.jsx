import { BrowserRouter, Routes, Route } from "react-router-dom";
import MenuPage from "./pages/customer/MenuPage";
import OrderStatusPage from "./pages/customer/OrderStatusPage";
import LoginPage from "./pages/LoginPage";
import MenuManagePage from "./pages/admin/MenuManagePage";
import KitchenPage from "./pages/kitchen/KitchenPage";
import TablesPage from "./pages/admin/TablesPage";
import ReportPage from "./pages/admin/ReportPage";
import ProtectedRoute from "./components/ProtectedRoute";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/table/:token" element={<MenuPage />} />
        <Route path="/table/:token/orders" element={<OrderStatusPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/admin" element={<ProtectedRoute role="admin"><MenuManagePage /></ProtectedRoute>} />
        <Route path="/kitchen" element={<ProtectedRoute role={["kitchen", "admin"]}><KitchenPage /></ProtectedRoute>} />
        <Route path="/admin/tables" element={<ProtectedRoute role="admin"><TablesPage /></ProtectedRoute>} />
<Route path="/admin/report" element={<ProtectedRoute role="admin"><ReportPage /></ProtectedRoute>} />
      </Routes>
    </BrowserRouter>
  );
}