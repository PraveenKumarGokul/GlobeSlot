const ADMIN_ACTIVITY_EVENT = "admin:activity";

function getStoredAdminRole() {
  try {
    const savedUser = JSON.parse(localStorage.getItem("globeslot_user") || "null");
    const role = String(savedUser?.role || savedUser?.user?.role || "").toUpperCase();
    return role === "ADMIN" || role === "SUPER_ADMIN" ? role : null;
  } catch {
    return null;
  }
}

export function emitAdminActivityNotification(activity) {
  if (typeof window === "undefined") return;
  const role = getStoredAdminRole();
  if (!role) return;

  let normalizedActivity = activity;
  if (role === "SUPER_ADMIN" && activity?.actionUrl?.startsWith("/admin/")) {
    const routeMap = [
      ["/admin/tenant-requests", "/super-admin/tenants"],
      ["/admin/tenants", "/super-admin/tenants"],
      ["/admin/users", "/super-admin/users"],
      ["/admin/subscriptions", "/super-admin/subscriptions"],
      ["/admin/billing", "/super-admin/billing"],
      ["/admin/monitoring", "/super-admin/appointments"],
      ["/admin/announcements", "/super-admin/announcements"],
      ["/admin/support", "/super-admin/support"],
      ["/admin/analytics", "/super-admin/analytics"],
      ["/admin/profile", "/super-admin/profile"],
      ["/admin/dashboard", "/super-admin/dashboard"],
    ];
    const match = routeMap.find(([from]) => activity.actionUrl === from || activity.actionUrl.startsWith(`${from}/`) || activity.actionUrl.startsWith(`${from}?`));
    if (match) {
      normalizedActivity = {
        ...activity,
        actionUrl: `${match[1]}${activity.actionUrl.slice(match[0].length)}`,
      };
    }
  }

  window.dispatchEvent(new CustomEvent(ADMIN_ACTIVITY_EVENT, { detail: normalizedActivity }));
}

function getRouteForMutation(path, role) {
  const isSuperAdmin = role === "SUPER_ADMIN";
  if (/tenant-requests|\/requests(?:\/|$)/.test(path)) {
    return { entity: "Tenant request", route: isSuperAdmin ? "/super-admin/tenants" : "/admin/tenant-requests" };
  }
  if (/tenant-management|dashboard\/tenants|\/tenants(?:\/|$)/.test(path)) {
    return { entity: "Tenant", route: isSuperAdmin ? "/super-admin/tenants" : "/admin/tenants" };
  }
  if (/\/roles?(?:\/|$)|\/permissions?(?:\/|$)/.test(path)) {
    return { entity: "User access", route: isSuperAdmin ? "/super-admin/roles-permissions" : "/admin/roles-permissions" };
  }
  if (/\/super-admin\/admins?(?:\/|$)|^\/admins?(?:\/|$)/.test(path)) {
    return { entity: "Admin account", route: "/super-admin/admins" };
  }
  if (/\/users?(?:\/|$)/.test(path)) {
    return { entity: "User", route: isSuperAdmin ? "/super-admin/users" : "/admin/users" };
  }
  if (/service/.test(path)) {
    return { entity: "Service", route: "/admin/services" };
  }
  if (/subscription|\/plans?(?:\/|$)/.test(path)) {
    return { entity: "Subscription", route: isSuperAdmin ? "/super-admin/subscriptions" : "/admin/subscriptions" };
  }
  if (/billing|invoice|payment/.test(path)) {
    return { entity: "Billing record", route: isSuperAdmin ? "/super-admin/billing" : "/admin/subscriptions" };
  }
  if (/appointment|booking/.test(path)) {
    return { entity: "Appointment", route: isSuperAdmin ? "/super-admin/appointments" : "/admin/monitoring" };
  }
  if (/announcement/.test(path)) {
    return { entity: "Announcement", route: isSuperAdmin ? "/super-admin/announcements" : "/admin/announcements" };
  }
  if (/support|ticket/.test(path)) {
    return { entity: "Support ticket", route: isSuperAdmin ? "/super-admin/support" : "/admin/support" };
  }
  if (/report|analytics|export/.test(path)) {
    return { entity: "Report", route: isSuperAdmin ? "/super-admin/analytics" : "/admin/analytics" };
  }
  if (/settings|profile/.test(path)) {
    return { entity: "Admin settings", route: isSuperAdmin ? "/super-admin/settings" : "/admin/profile" };
  }
  return { entity: "Admin dashboard", route: isSuperAdmin ? "/super-admin/dashboard" : "/admin/dashboard" };
}

function getMutationPath(config) {
  const rawUrl = String(config?.url || "");
  let pathname = rawUrl.split(/[?#]/, 1)[0];
  try {
    pathname = new URL(rawUrl, window.location.origin).pathname;
  } catch {
    // Use the raw relative path when the URL cannot be parsed.
  }
  return pathname.replace(/^\/api(?=\/)/, "").toLowerCase();
}

function getMutationVerb(method, path) {
  if (/\/approve(?:\/|$)/.test(path)) return "approved";
  if (/\/reject(?:\/|$)/.test(path)) return "rejected";
  if (/\/publish(?:\/|$)/.test(path)) return "published";
  if (/\/deactivate(?:\/|$)/.test(path)) return "deactivated";
  if (/\/cancel(?:\/|$)/.test(path)) return "cancelled";
  if (/\/renew(?:\/|$)/.test(path)) return "renewed";
  if (/change-plan/.test(path)) return "plan change requested";
  if (/\/paid(?:\/|$)/.test(path)) return "marked paid";
  if (/\/status(?:\/|$)/.test(path)) return "status updated";
  if (/\/reset(?:\/|$)/.test(path)) return "reset";
  if (method === "delete") return "deleted";
  if (method === "post") return "created";
  return "updated";
}

export function adminActivityFromMutation(response) {
  const config = response?.config;
  const method = String(config?.method || "get").toLowerCase();
  if (!["post", "put", "patch", "delete"].includes(method)) return null;

  const path = getMutationPath(config);
  if (!path || /\/notifications(?:\/|$)|\/auth(?:\/|$)/.test(path)) return null;

  const role = getStoredAdminRole();
  if (!role) return null;

  const { entity, route } = getRouteForMutation(path, role);
  const verb = getMutationVerb(method, path);
  const title = `${entity} ${verb}`;
  const responseMessage = response?.data?.message;

  return {
    title: title.slice(0, 255),
    message: typeof responseMessage === "string" && responseMessage.trim()
      ? responseMessage.trim().slice(0, 1000)
      : `${entity} was ${verb}.`,
    actionUrl: route,
    entityType: entity.toUpperCase().replace(/\s+/g, "_"),
    category: "Admin Activity",
    severity: "success",
    metadata: { sourcePath: path, method },
  };
}
