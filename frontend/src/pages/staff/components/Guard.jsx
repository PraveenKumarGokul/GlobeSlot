import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../../hooks/useAuth.js";

const ROLE_DESTINATIONS = {
  SUPER_ADMIN: "/super-admin",
  ADMIN: "/admin",
  BUSINESS: "/tenant-admin",
  TENANT_ADMIN: "/tenant-admin",
  CUSTOMER: "/customer",
};

export default function Guard() {
  const { user, loading } = useAuth();

  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;

  const role = (user?.role || user?.user?.role || "").toUpperCase();
  if (role !== "STAFF") {
    return <Navigate to={ROLE_DESTINATIONS[role] || "/login"} replace />;
  }

  return <Outlet />;
}
