import { Route, Navigate, Outlet } from "react-router-dom";
import AdminLayout from "../../layouts/AdminLayout.jsx";
import { useAuth } from "../../hooks/useAuth.js";

import AdminDashboardPage from "./pages/AdminDashboardPage.jsx";
import AdminTenantsPage from "./pages/AdminTenantsPage.jsx";
import AdminUsersPage from "./pages/AdminUsersPage.jsx";
import AdminRolesPermissionsPage from "./pages/AdminRolesPermissionsPage.jsx";
import AdminServicesPage from "./pages/AdminServicesPage.jsx";
import AdminSubscriptionsPage from "./pages/AdminSubscriptionsPage.jsx";
import AdminBillingPage from "./pages/AdminBillingPage.jsx";
import AdminReportsPage from "./pages/AdminReportsPage.jsx";
import AdminMonitoringPage from "./pages/AdminMonitoringPage.jsx";
import AdminAuditLogsPage from "./pages/AdminAuditLogsPage.jsx";
import AdminSupportPage from "./pages/AdminSupportPage.jsx";
import AdminAnnouncementsPage from "./pages/AdminAnnouncementsPage.jsx";
import AdminProfilePage from "./pages/AdminProfilePage.jsx";

export function AdminGuard() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  const role = (user?.role || user?.user?.role || "").toUpperCase();
  const isActive =
    user?.isActive !== false &&
    user?.status !== "SUSPENDED" &&
    user?.status !== "Suspended";
  if (!isActive) {
    localStorage.removeItem("globeslot_token");
    localStorage.removeItem("globeslot_user");
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("auth:unauthorized"));
    }
    return <Navigate to="/login" replace />;
  }
  if (role !== "ADMIN" && role !== "SUPER_ADMIN") {
    const destinations = {
      BUSINESS: "/tenant-admin",
      TENANT_ADMIN: "/tenant-admin",
      STAFF: "/staff",
      CUSTOMER: "/customer",
    };
    return <Navigate to={destinations[role] || "/login"} replace />;
  }
  return <Outlet />;
}

export function AdminPermissionGuard({ requiredPermission }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  const role = (user?.role || user?.user?.role || "").toUpperCase();
  if (role === "SUPER_ADMIN") return <Outlet />;
  if (role !== "ADMIN") return <Navigate to="/admin" replace />;

  const permissions = Array.isArray(user?.permissions)
    ? user.permissions
    : Array.isArray(user?.adminProfile?.permissions)
      ? user.adminProfile.permissions
      : [];

  if (requiredPermission && permissions.length > 0) {
    const norm = requiredPermission.toLowerCase();
    const hasPerm = permissions.some((p) => {
      const pl = p.toLowerCase();
      if (norm.includes("user") && pl.includes("user")) return true;
      if (norm.includes("support") && (pl.includes("support") || pl.includes("help") || pl.includes("customer"))) return true;
      if (norm.includes("announcement") && (pl.includes("announcement") || pl.includes("notification") || pl.includes("support"))) return true;
      if (norm.includes("tenant") && pl.includes("tenant")) return true;
      if (norm.includes("billing") && (pl.includes("billing") || pl.includes("subscription"))) return true;
      if (norm.includes("analytic") && (pl.includes("analytic") || pl.includes("report"))) return true;
      if (norm.includes("monitor") && (pl.includes("monitor") || pl.includes("telemetry") || pl.includes("appointment"))) return true;
      if (norm.includes("audit") && (pl.includes("audit") || pl.includes("log"))) return true;
      return pl === norm || pl.includes(norm) || norm.includes(pl);
    });
    if (!hasPerm) {
      return <Navigate to="/admin" replace />;
    }
  }
  return <Outlet />;
}

export const adminRoutes = (
  <Route path="/admin" element={<AdminGuard />}>
    <Route element={<AdminLayout />}>
      <Route index element={<AdminDashboardPage />} />
      <Route path="dashboard" element={<AdminDashboardPage />} />
      <Route
        element={<AdminPermissionGuard requiredPermission="Manage Tenants" />}
      >
        <Route path="tenants" element={<AdminTenantsPage />} />
        <Route path="tenant-requests" element={<AdminTenantsPage />} />
        <Route path="services" element={<AdminServicesPage />} />
      </Route>
      <Route
        element={
          <AdminPermissionGuard requiredPermission="Manage Platform Users" />
        }
      >
        <Route path="users" element={<AdminUsersPage />} />
        <Route path="roles-permissions" element={<AdminRolesPermissionsPage />} />
      </Route>
      <Route
        element={
          <AdminPermissionGuard requiredPermission="Billing & Subscriptions" />
        }
      >
        <Route path="subscriptions" element={<AdminSubscriptionsPage />} />
        <Route path="billing" element={<AdminBillingPage />} />
      </Route>
      <Route
        element={
          <AdminPermissionGuard requiredPermission="Platform Analytics" />
        }
      >
        <Route path="analytics" element={<AdminReportsPage />} />
      </Route>
      <Route
        element={
          <AdminPermissionGuard requiredPermission="System Monitoring" />
        }
      >
        <Route path="monitoring" element={<AdminMonitoringPage />} />
        <Route path="appointments" element={<AdminMonitoringPage />} />
      </Route>
      <Route
        element={
          <AdminPermissionGuard requiredPermission="Audit Logs Access" />
        }
      >
        <Route path="audit-logs" element={<AdminAuditLogsPage />} />
      </Route>
      <Route
        element={
          <AdminPermissionGuard requiredPermission="Customer Support" />
        }
      >
        <Route path="support" element={<AdminSupportPage />} />
        <Route path="notifications" element={<AdminSupportPage />} />
      </Route>
      <Route path="announcements" element={<AdminAnnouncementsPage />} />
      <Route path="profile" element={<AdminProfilePage />} />
      <Route path="settings" element={<Navigate to="/admin" replace />} />
    </Route>
  </Route>
);

export default adminRoutes;
