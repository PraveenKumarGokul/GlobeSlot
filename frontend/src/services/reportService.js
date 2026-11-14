import api from "./api.js";

export const reportService = {
  getAdminAnalytics: (params) => api.get("/admin/reports/analytics", { params }),
  exportAdminAnalytics: (params) =>
    api.get("/admin/reports/export", { params, responseType: "blob" }),
  getSuperAdminAnalytics: (params) =>
    api.get("/super-admin/reports/analytics", { params }),
  exportSuperAdminAnalytics: (params) =>
    api.get("/super-admin/reports/export", { params, responseType: "blob" })
};

export default reportService;
