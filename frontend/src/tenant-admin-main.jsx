import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import AppProviders from "./app/providers.jsx";
import { authRoutes } from "./features/auth/routes.jsx";
import { tenantAdminRoutes } from "./features/tenant-admin/routes.jsx";
import "./index.css";
import "./App.css";

function TenantHomeRedirect() {
  let role = "";
  try {
    role = JSON.parse(localStorage.getItem("globeslot_user") || "null")?.role || "";
  } catch {
    role = "";
  }

  const destination = ["BUSINESS", "TENANT_ADMIN"].includes(role)
    ? "/tenant-admin"
    : "/login";

  return <Navigate to={destination} replace />;
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <AppProviders>
        <Routes>
          <Route path="/" element={<TenantHomeRedirect />} />
          <Route path="/dashboard" element={<TenantHomeRedirect />} />
          {authRoutes}
          {tenantAdminRoutes}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AppProviders>
    </BrowserRouter>
  </StrictMode>,
);
