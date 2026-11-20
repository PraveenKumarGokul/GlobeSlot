import { lazy, Suspense } from "react";
import { Route } from "react-router-dom";
import StaffLayout from "../../layouts/StaffLayout.jsx";
import Guard from "./components/Guard.jsx";
import LoadingState from "./components/LoadingState.jsx";
import { Briefcase, Calendar, Clock, FileText, LayoutDashboard, TrendingUp } from "lucide-react";

const staffNavigation = [
  { label: "Overview", path: "/staff", icon: LayoutDashboard },
  { label: "Appointments", path: "/staff/appointments", icon: Clock },
  { label: "My Schedule", path: "/staff/schedule", icon: Calendar },
  { label: "Leave Requests", path: "/staff/leave-requests", icon: FileText },
  { label: "Assigned Services", path: "/staff/services", icon: Briefcase },
  { label: "My Performance", path: "/staff/performance", icon: TrendingUp },
];

const DashboardPage = lazy(() => import("./pages/DashboardPage.jsx"));
const SchedulePage = lazy(() => import("./pages/SchedulePage.jsx"));
const AppointmentsPage = lazy(() => import("./pages/AppointmentsPage.jsx"));
const LeaveRequestsPage = lazy(() => import("./pages/LeaveRequestsPage.jsx"));
const AssignedServicesPage = lazy(() => import("./pages/AssignedServicesPage.jsx"));
const PerformancePage = lazy(() => import("./pages/PerformancePage.jsx"));
const ProfilePage = lazy(() => import("./pages/ProfilePage.jsx"));

function PageFallback() {
  return (
    <div className="min-h-[50vh] flex items-center justify-center p-8">
      <LoadingState label="Loading staff module..." />
    </div>
  );
}

export function StaffRoutes() {
  return (
    <Route path="/staff" element={<Guard />}>
      <Route element={<StaffLayout items={staffNavigation} />}>
        <Route
          index
          element={
            <Suspense fallback={<PageFallback />}>
              <DashboardPage />
            </Suspense>
          }
        />
        <Route
          path="schedule"
          element={
            <Suspense fallback={<PageFallback />}>
              <SchedulePage />
            </Suspense>
          }
        />
        <Route
          path="appointments"
          element={
            <Suspense fallback={<PageFallback />}>
              <AppointmentsPage />
            </Suspense>
          }
        />
        <Route
          path="customers"
          element={
            <Suspense fallback={<PageFallback />}>
              <AppointmentsPage />
            </Suspense>
          }
        />
        <Route
          path="leave-requests"
          element={
            <Suspense fallback={<PageFallback />}>
              <LeaveRequestsPage />
            </Suspense>
          }
        />
        <Route
          path="notifications"
          element={
            <Suspense fallback={<PageFallback />}>
              <DashboardPage />
            </Suspense>
          }
        />
        <Route
          path="services"
          element={
            <Suspense fallback={<PageFallback />}>
              <AssignedServicesPage />
            </Suspense>
          }
        />
        <Route
          path="performance"
          element={
            <Suspense fallback={<PageFallback />}>
              <PerformancePage />
            </Suspense>
          }
        />
        <Route
          path="profile"
          element={
            <Suspense fallback={<PageFallback />}>
              <ProfilePage />
            </Suspense>
          }
        />
        <Route
          path="settings"
          element={
            <Suspense fallback={<PageFallback />}>
              <ProfilePage />
            </Suspense>
          }
        />
      </Route>
    </Route>
  );
}

export default StaffRoutes;
