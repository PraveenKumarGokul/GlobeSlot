const express = require("express");
const dashboardRoutes = require("./dashboard/dashboard.routes");
const tenantManagementRoutes = require("./tenant-management/tenant-management.routes");
const adminsRoutes = require("./admins/admins.routes");
const usersRoutes = require("./users/users.routes");
const subscriptionPlansRoutes = require("./subscription-plans/subscription-plans.routes");
const subscriptionManagementRoutes = require("./subscription-management/subscription-management.routes");
const billingInvoicesRoutes = require("./billing-invoices/billing-invoices.routes");
const appointmentsRoutes = require("./appointments/appointments.routes");
const servicesRoutes = require("./services/services.routes");

const router = express.Router();

router.use("/dashboard", dashboardRoutes);
router.use("/admins", adminsRoutes);
router.use("/admin-management", adminsRoutes);
router.use("/users", usersRoutes);
router.use("/user-management", usersRoutes);
router.use("/roles", usersRoutes);
router.use("/roles-permissions", usersRoutes);
router.use("/tenants", tenantManagementRoutes);
router.use("/tenant-management", tenantManagementRoutes);
router.use("/subscription-plans", subscriptionPlansRoutes);
router.use("/plans", subscriptionPlansRoutes);
router.use("/subscription-management", subscriptionManagementRoutes);
router.use("/subscriptions", subscriptionManagementRoutes);
router.use("/billing-invoices", billingInvoicesRoutes);
router.use("/invoices", billingInvoicesRoutes);
router.use("/billing", billingInvoicesRoutes);
router.use("/payments", billingInvoicesRoutes);
router.use("/appointments", appointmentsRoutes);
router.use("/appointment-monitoring", appointmentsRoutes);
router.use("/services", servicesRoutes);
router.use("/service-management", servicesRoutes);

module.exports = router;
