import { lazy, Suspense } from "react";
import { Route, Navigate, Outlet } from "react-router-dom";
import AdminLayout from "../../layouts/AdminLayout.jsx";
import { useAuth } from "../../hooks/useAuth.js";
import {
  BarChart3,
  Briefcase,
  Building2,
  CalendarDays,
  CreditCard,
  LayoutDashboard,
  LifeBuoy,
  Loader2,
  Megaphone,
  Users,
} from "lucide-react";

const adminNavigation = [
  { label: "Dashboard", path: "/admin", icon: LayoutDashboard },
  { label: "Tenant Management", path: "/admin/tenants", icon: Building2 },
  { label: "User Management", path: "/admin/users", icon: Users },
  { label: "Appointment Monitoring", path: "/admin/appointments", icon: CalendarDays },
  { label: "Service Management", path: "/admin/services", icon: Briefcase },
  { label: "Subscription Monitoring", path: "/admin/subscriptions", icon: CreditCard },
  { label: "Reports & Analytics", path: "/admin/analytics", icon: BarChart3 },
  { label: "Announcements", path: "/admin/announcements", icon: Megaphone },
  { label: "Support & Helpdesk", path: "/admin/support", icon: LifeBuoy },
];

const DashboardPage = lazy(() => import("./pages/DashboardPage.jsx"));
const TenantsPage = lazy(() => import("./pages/TenantsPage.jsx"));
const UsersPage = lazy(() => import("./pages/UsersPage.jsx"));
const ServicesPage = lazy(() => import("./pages/ServicesPage.jsx"));
const SubscriptionsPage = lazy(() => import("./pages/SubscriptionsPage.jsx"));
const ReportsPage = lazy(() => import("./pages/ReportsPage.jsx"));
const MonitoringPage = lazy(() => import("./pages/MonitoringPage.jsx"));
const SupportPage = lazy(() => import("./pages/SupportPage.jsx"));
const AnnouncementsPage = lazy(() => import("./pages/AnnouncementsPage.jsx"));
const ProfilePage = lazy(() => import("./pages/ProfilePage.jsx"));

function PageFallback() {
  return (
    <div className="flex items-center justify-center min-h-[50vh] p-8 text-slate-400">
      <div className="flex items-center gap-2.5">
        <Loader2 className="w-5 h-5 animate-spin text-brand-600" />
        <span className="text-xs font-semibold text-slate-600">Loading module...</span>
      </div>
    </div>
  );
}

export function Guard() {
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

export function PermissionGuard({ requiredPermission }) {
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

export function Routes() {
  return (
    <Route path="/admin" element={<Guard />}>
      <Route element={<AdminLayout items={adminNavigation} />}>
        <Route index element={<Suspense fallback={<PageFallback />}><DashboardPage /></Suspense>} />
        <Route path="dashboard" element={<Suspense fallback={<PageFallback />}><DashboardPage /></Suspense>} />
        <Route
          element={<PermissionGuard requiredPermission="Manage Tenants" />}
        >
          <Route path="tenants" element={<Suspense fallback={<PageFallback />}><TenantsPage /></Suspense>} />
          <Route path="services" element={<Suspense fallback={<PageFallback />}><ServicesPage /></Suspense>} />
        </Route>
        <Route
          element={
            <PermissionGuard requiredPermission="Manage Platform Users" />
          }
        >
          <Route path="users" element={<Suspense fallback={<PageFallback />}><UsersPage /></Suspense>} />
        </Route>
        <Route
          element={
            <PermissionGuard requiredPermission="Billing & Subscriptions" />
          }
        >
          <Route path="subscriptions" element={<Suspense fallback={<PageFallback />}><SubscriptionsPage /></Suspense>} />
        </Route>
        <Route
          element={
            <PermissionGuard requiredPermission="Platform Analytics" />
          }
        >
          <Route path="analytics" element={<Suspense fallback={<PageFallback />}><ReportsPage /></Suspense>} />
        </Route>
        <Route
          element={
            <PermissionGuard requiredPermission="System Monitoring" />
          }
        >
          <Route path="monitoring" element={<Suspense fallback={<PageFallback />}><MonitoringPage /></Suspense>} />
          <Route path="appointments" element={<Suspense fallback={<PageFallback />}><MonitoringPage /></Suspense>} />
        </Route>
        <Route
          element={
            <PermissionGuard requiredPermission="Customer Support" />
          }
        >
          <Route path="support" element={<Suspense fallback={<PageFallback />}><SupportPage /></Suspense>} />
          <Route path="notifications" element={<Suspense fallback={<PageFallback />}><SupportPage /></Suspense>} />
        </Route>
        <Route path="announcements" element={<Suspense fallback={<PageFallback />}><AnnouncementsPage /></Suspense>} />
        <Route path="profile" element={<Suspense fallback={<PageFallback />}><ProfilePage /></Suspense>} />
        <Route path="settings" element={<Navigate to="/admin" replace />} />
      </Route>
    </Route>
  );
}

export default Routes;
