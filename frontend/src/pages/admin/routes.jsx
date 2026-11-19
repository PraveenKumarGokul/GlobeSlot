import { lazy, Suspense } from "react";
import { Route, Navigate, Outlet } from "react-router-dom";
import AdminLayout from "../../layouts/AdminLayout.jsx";
import { useAuth } from "../../hooks/useAuth.js";
import { Loader2 } from "lucide-react";

const AdminDashboardPage = lazy(() => import("./pages/AdminDashboardPage.jsx"));
const AdminTenantsPage = lazy(() => import("./pages/AdminTenantsPage.jsx"));
const AdminUsersPage = lazy(() => import("./pages/AdminUsersPage.jsx"));
const AdminRolesPermissionsPage = lazy(() => import("./pages/AdminRolesPermissionsPage.jsx"));
const AdminServicesPage = lazy(() => import("./pages/AdminServicesPage.jsx"));
const AdminSubscriptionsPage = lazy(() => import("./pages/AdminSubscriptionsPage.jsx"));
const AdminReportsPage = lazy(() => import("./pages/AdminReportsPage.jsx"));
const AdminMonitoringPage = lazy(() => import("./pages/AdminMonitoringPage.jsx"));
const AdminSupportPage = lazy(() => import("./pages/AdminSupportPage.jsx"));
const AdminAnnouncementsPage = lazy(() => import("./pages/AdminAnnouncementsPage.jsx"));
const AdminProfilePage = lazy(() => import("./pages/AdminProfilePage.jsx"));

function AdminPageFallback() {
  return (
    <div className="flex items-center justify-center min-h-[50vh] p-8 text-slate-400">
      <div className="flex items-center gap-2.5">
        <Loader2 className="w-5 h-5 animate-spin text-brand-600" />
        <span className="text-xs font-semibold text-slate-600">Loading module...</span>
      </div>
    </div>
  );
}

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

export function AdminRoutes() {
  return (
    <Route path="/admin" element={<AdminGuard />}>
      <Route element={<AdminLayout />}>
        <Route index element={<Suspense fallback={<AdminPageFallback />}><AdminDashboardPage /></Suspense>} />
        <Route path="dashboard" element={<Suspense fallback={<AdminPageFallback />}><AdminDashboardPage /></Suspense>} />
        <Route
          element={<AdminPermissionGuard requiredPermission="Manage Tenants" />}
        >
          <Route path="tenants" element={<Suspense fallback={<AdminPageFallback />}><AdminTenantsPage /></Suspense>} />
          <Route path="services" element={<Suspense fallback={<AdminPageFallback />}><AdminServicesPage /></Suspense>} />
        </Route>
        <Route
          element={
            <AdminPermissionGuard requiredPermission="Manage Platform Users" />
          }
        >
          <Route path="users" element={<Suspense fallback={<AdminPageFallback />}><AdminUsersPage /></Suspense>} />
          <Route path="roles-permissions" element={<Suspense fallback={<AdminPageFallback />}><AdminRolesPermissionsPage /></Suspense>} />
        </Route>
        <Route
          element={
            <AdminPermissionGuard requiredPermission="Billing & Subscriptions" />
          }
        >
          <Route path="subscriptions" element={<Suspense fallback={<AdminPageFallback />}><AdminSubscriptionsPage /></Suspense>} />
        </Route>
        <Route
          element={
            <AdminPermissionGuard requiredPermission="Platform Analytics" />
          }
        >
          <Route path="analytics" element={<Suspense fallback={<AdminPageFallback />}><AdminReportsPage /></Suspense>} />
        </Route>
        <Route
          element={
            <AdminPermissionGuard requiredPermission="System Monitoring" />
          }
        >
          <Route path="monitoring" element={<Suspense fallback={<AdminPageFallback />}><AdminMonitoringPage /></Suspense>} />
          <Route path="appointments" element={<Suspense fallback={<AdminPageFallback />}><AdminMonitoringPage /></Suspense>} />
        </Route>
        <Route
          element={
            <AdminPermissionGuard requiredPermission="Customer Support" />
          }
        >
          <Route path="support" element={<Suspense fallback={<AdminPageFallback />}><AdminSupportPage /></Suspense>} />
          <Route path="notifications" element={<Suspense fallback={<AdminPageFallback />}><AdminSupportPage /></Suspense>} />
        </Route>
        <Route path="announcements" element={<Suspense fallback={<AdminPageFallback />}><AdminAnnouncementsPage /></Suspense>} />
        <Route path="profile" element={<Suspense fallback={<AdminPageFallback />}><AdminProfilePage /></Suspense>} />
        <Route path="settings" element={<Navigate to="/admin" replace />} />
      </Route>
    </Route>
  );
}

export default AdminRoutes;
