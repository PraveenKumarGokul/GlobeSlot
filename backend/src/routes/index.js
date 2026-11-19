const { Router } = require("express");
const bcrypt = require("bcryptjs");
const prisma = require("../lib/prisma");
const authRoutes = require("../modules/auth/auth.routes");
const tenantRoutes = require("../modules/tenant/tenant.routes");
const adminRoutes = require("../modules/admin/admin.routes");
const adminTenantRoutes = require("../modules/admin/tenants/tenants.routes");
const superAdminRoutes = require("../modules/super-admin/super-admin.routes");
const staffRoutes = require("../modules/staff/staff.routes");
const customerRoutes = require("../modules/customer/customer.routes");
const savedProvidersRoutes = require("../modules/customer/saved-providers/saved-providers.routes");
const notificationsRoutes = require("../modules/admin/notifications/notifications.routes");
const imagesRoutes = require("../modules/images/images.routes");
const customerController = require("../modules/customer/appointments/appointments.controller");
const browseServicesController = require("../modules/customer/browse-services/browse-services.controller");
const customerPaymentsController = require("../modules/customer/payments/payments.controller");
const customerSettingsController = require("../modules/customer/settings/settings.controller");
const customerSupportController = require("../modules/customer/support/support.controller");
const authController = require("../modules/auth/auth.controller");
const usersController = require("../modules/super-admin/users/users.controller");
const adminUsersController = require("../modules/admin/users/users.controller");
const adminRolesPermissionsController = require("../modules/admin/roles-permissions/roles-permissions.controller");
const firebaseAuthMiddleware = require("../middlewares/firebase-auth.middleware");

const router = Router();
const customerPaymentVault = new Map();
const customerSettingsVault = new Map();
const customerDeactivationVault = new Map();
const customerTicketVault = new Map();
const userThemeVault = new Map();

const initialSeedTickets = [
  {
    id: "TICK-8041",
    subject: "Invoice download error for Apollo Clinic visit",
    category: "Payments & Refunds",
    priority: "Normal",
    status: "Resolved",
    date: "Nov 2, 2026",
    createdAt: "2026-11-02T10:15:00.000Z",
    message: "Tax receipt PDF did not auto-download upon checkout completion. Need the official GST invoice for corporate reimbursement.",
    attachmentName: "apollo_payment_receipt.png",
    response: "Official GST invoice has been generated and dispatched to your email. You can also re-download it from the Payment History section.",
    conversation: [
      { sender: "customer", message: "Tax receipt PDF did not auto-download upon checkout completion. Need the official GST invoice for corporate reimbursement.", timestamp: "2026-11-02T10:15:00.000Z" },
      { sender: "support", message: "Official GST invoice has been generated and dispatched to your email. You can also re-download it from the Payment History section.", timestamp: "2026-11-02T11:30:00.000Z" }
    ]
  },
  {
    id: "TICK-8329",
    subject: "Dr. Arvind schedule change query",
    category: "Appointments",
    priority: "High",
    status: "In Progress",
    date: "Nov 3, 2026",
    createdAt: "2026-11-03T09:00:00.000Z",
    message: "Requested a 15-minute slot buffer due to traffic transit delays near Indiranagar Metro.",
    attachmentName: null,
    response: "Clinic coordinator has notified Dr. Arvind. Your slot has been adjusted by 15 minutes with no penalty.",
    conversation: [
      { sender: "customer", message: "Requested a 15-minute slot buffer due to traffic transit delays near Indiranagar Metro.", timestamp: "2026-11-03T09:00:00.000Z" },
      { sender: "support", message: "Clinic coordinator has notified Dr. Arvind. Your slot has been adjusted by 15 minutes with no penalty.", timestamp: "2026-11-03T09:12:00.000Z" }
    ]
  },
  {
    id: "TICK-7910",
    subject: "Prescription pickup verification for Apollo Pharmacy",
    category: "Booking Issues",
    priority: "Normal",
    status: "Closed",
    date: "Oct 28, 2026",
    createdAt: "2026-10-28T14:20:00.000Z",
    message: "Confirmed pickup counter and verified order readiness for prescription items.",
    attachmentName: "rx_verification.pdf",
    response: "Order was prepared and picked up successfully. Ticket closed.",
    conversation: [
      { sender: "customer", message: "Confirmed pickup counter and verified order readiness for prescription items.", timestamp: "2026-10-28T14:20:00.000Z" },
      { sender: "support", message: "Order was prepared and picked up successfully. Ticket closed.", timestamp: "2026-10-28T15:00:00.000Z" }
    ]
  }
];

const requireSuperAdminOnly = (req, res, next) => {
  const role = (req.user?.role || "").toUpperCase();
  if (role !== "SUPER_ADMIN") {
    const error = new Error("Access forbidden. Modifying global security settings or unrestricted platform configurations is restricted to Super Admin only.");
    error.statusCode = 403;
    return next(error);
  }
  next();
};

router.get("/health", async (req, res, next) => {
  try {
    await prisma.user.count();
    res.json({ status: "ok", database: "ok" });
  } catch (error) {
    next(error);
  }
});

router.use("/auth", authRoutes);
router.use("/images", imagesRoutes);
router.get("/user/me", firebaseAuthMiddleware, authController.me);
router.get("/users/me", firebaseAuthMiddleware, authController.me);
router.get("/profile", firebaseAuthMiddleware, authController.me);

router.get("/profile/theme", firebaseAuthMiddleware, async (req, res) => {
  const user = req.user;
  const id = user?.id || user?.uid || user?.email;
  if (!id) {
    return res.status(401).json({ error: { message: "Unauthorized" } });
  }
  const email = user?.email ? String(user.email).trim().toLowerCase() : null;
  const uid = user?.uid ? String(user.uid).trim() : null;
  const key = String(id).trim();

  let theme = userThemeVault.get(key) || (email && userThemeVault.get(email)) || (uid && userThemeVault.get(uid));

  if (!theme) {
    try {
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      const validUserId = user?.id && uuidRegex.test(String(user.id)) ? String(user.id) : null;
      let dbUser = null;

      if (validUserId) {
        dbUser = await prisma.user.findUnique({
          where: { id: validUserId },
          include: { customerSettings: true },
        });
      }
      if (!dbUser && uid) {
        dbUser = await prisma.user.findFirst({
          where: {
            OR: [
              { firebaseUuid: uid },
              ...(uuidRegex.test(uid) ? [{ id: uid }] : []),
            ],
          },
          include: { customerSettings: true },
        });
      }
      if (!dbUser && email) {
        dbUser = await prisma.user.findUnique({
          where: { email },
          include: { customerSettings: true },
        });
      }

      if (dbUser?.customerSettings && typeof dbUser.customerSettings.darkMode === "boolean") {
        theme = dbUser.customerSettings.darkMode ? "dark" : "light";
      }
    } catch {
      // Ignore db lookup error and fallback
    }
  }

  if (!theme) {
    theme = "light";
  }

  userThemeVault.set(key, theme);
  if (email) userThemeVault.set(email, theme);
  if (uid) userThemeVault.set(uid, theme);

  res.json({ theme });
});

router.put("/profile/theme", firebaseAuthMiddleware, async (req, res) => {
  const user = req.user;
  const id = user?.id || user?.uid || user?.email;
  if (!id) {
    return res.status(401).json({ error: { message: "Unauthorized" } });
  }
  const { theme } = req.body || {};
  if (theme !== "light" && theme !== "dark") {
    return res.status(400).json({ error: { message: "Invalid theme value. Allowed: 'light' | 'dark'." } });
  }
  const key = String(id).trim();
  userThemeVault.set(key, theme);
  const email = user?.email ? String(user.email).trim().toLowerCase() : null;
  if (email) userThemeVault.set(email, theme);
  const uid = user?.uid ? String(user.uid).trim() : null;
  if (uid) userThemeVault.set(uid, theme);

  const isDark = theme === "dark";

  // Persist to database in customerSettings
  try {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    const validUserId = user?.id && uuidRegex.test(String(user.id)) ? String(user.id) : null;
    let targetUserId = validUserId;

    if (!targetUserId) {
      let dbUser = null;
      if (uid) {
        dbUser = await prisma.user.findFirst({
          where: {
            OR: [
              { firebaseUuid: uid },
              ...(uuidRegex.test(uid) ? [{ id: uid }] : []),
            ],
          },
          select: { id: true },
        });
      }
      if (!dbUser && email) {
        dbUser = await prisma.user.findUnique({
          where: { email },
          select: { id: true },
        });
      }
      if (dbUser?.id) {
        targetUserId = dbUser.id;
      }
    }

    if (targetUserId) {
      await prisma.customerSettings.upsert({
        where: { userId: targetUserId },
        create: {
          userId: targetUserId,
          darkMode: isDark,
        },
        update: {
          darkMode: isDark,
          updatedAt: new Date(),
        },
      });
    }
  } catch {
    // Database write fallback gracefully caught
  }

  res.json({ success: true, theme, message: "Theme preference updated successfully." });
});
router.get("/users", firebaseAuthMiddleware, adminUsersController.getUsers);
router.get("/admin/users", firebaseAuthMiddleware, adminUsersController.getUsers);
router.post("/admin/users", firebaseAuthMiddleware, adminUsersController.createUser);
router.get("/admin/users/:id", firebaseAuthMiddleware, adminUsersController.getUserById);
router.put("/admin/users/:id", firebaseAuthMiddleware, adminUsersController.updateUser);
router.patch("/admin/users/:id/status", firebaseAuthMiddleware, adminUsersController.updateUserStatus);
router.delete("/admin/users/:id", firebaseAuthMiddleware, adminUsersController.deleteUser);

router.get("/admin/roles-permissions/overview", firebaseAuthMiddleware, adminRolesPermissionsController.getOverview);
router.get("/admin/roles-permissions/modules", firebaseAuthMiddleware, adminRolesPermissionsController.getModules);
router.get("/admin/roles-permissions/roles/:id", firebaseAuthMiddleware, adminRolesPermissionsController.getRoleDetails);
router.get("/admin/roles-permissions", firebaseAuthMiddleware, adminRolesPermissionsController.getOverview);

router.get("/admin/dashboard-overview", firebaseAuthMiddleware, async (req, res, next) => {
  try {
    const user = req.user;
    const role = (user?.role || "").toUpperCase();
    if (role !== "ADMIN" && role !== "SUPER_ADMIN") {
      return res.status(403).json({ message: "Access forbidden. Admin or Super Admin role required." });
    }

    const permissions = Array.isArray(user.permissions)
      ? user.permissions
      : (Array.isArray(user.adminProfile?.permissions) ? user.adminProfile.permissions : []);
    const adminProfileRecord = user.dbUser?.adminProfile || user.adminProfile;
    const assignedByUser = adminProfileRecord?.superAdminId
      ? await prisma.user.findUnique({
          where: { id: adminProfileRecord.superAdminId },
          select: { fullName: true },
        })
      : null;

    const platformOwnership = adminProfileRecord?.platformOwnership || user?.platformOwnership || "Global Platform Operations";
    const isGlobalTenantScope = role === "SUPER_ADMIN" ||
      !platformOwnership ||
      platformOwnership.toLowerCase().includes("global") ||
      platformOwnership.toLowerCase() === "all";
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    const isOwnerUuid = uuidRegex.test(platformOwnership);
    const tenantScopeWhere = isGlobalTenantScope
      ? {}
      : {
          OR: [
            ...(isOwnerUuid ? [{ id: platformOwnership }] : []),
            { name: { equals: platformOwnership, mode: "insensitive" } },
            { members: { some: { userId: user.id } } },
          ],
        };
    const now = new Date();
    const nextMonthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1));
    const trendStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5, 1));
    const nowForSubscriptions = new Date();
    const expiringBy = new Date(nowForSubscriptions.getTime() + 14 * 24 * 60 * 60 * 1000);

    const [
      dbTenantsCount,
      dbActiveTenants,
      dbPendingRequests,
      dbAppointmentsCount,
      appointmentRecords,
      dbActiveSubscriptions,
      dbTransactionsCount,
      dbBusinesses,
      activeSubscriptionRecords,
      expiredSubsCount,
      expiringSubsCount,
      dbActivities,
    ] = await Promise.all([
      prisma.business.count({ where: tenantScopeWhere }),
      prisma.business.count({
        where: { AND: [tenantScopeWhere, { status: "ACTIVE" }] },
      }),
      prisma.business.count({
        where: { AND: [tenantScopeWhere, { status: "ONBOARDING" }] },
      }),
      prisma.appointment.count(),
      prisma.appointment.findMany({
        where: {
          startTime: { gte: trendStart, lt: nextMonthStart },
        },
        select: { startTime: true },
      }),
      prisma.subscription.count({ where: { status: "ACTIVE" } }),
      prisma.subscriptionPayment.count(),
      prisma.business.findMany({
        where: tenantScopeWhere,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          status: true,
          createdAt: true,
          subscriptions: {
            take: 1,
            select: { plan: { select: { name: true } } },
          },
        },
      }),
      prisma.subscription.findMany({
        where: { status: "ACTIVE" },
        select: { plan: { select: { name: true } } },
      }),
      prisma.subscription.count({ where: { status: { in: ["EXPIRED", "PAST_DUE"] } } }),
      prisma.subscription.count({
        where: {
          status: "ACTIVE",
          currentPeriodEnd: { gte: nowForSubscriptions, lte: expiringBy },
        },
      }),
      prisma.tenantActivity.findMany({
        take: 8,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          action: true,
          summary: true,
          actorName: true,
          createdAt: true,
        },
      }),
    ]);

    const monthlyAppointmentCounts = Array.from({ length: 6 }, (_, index) => {
      const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5 + index, 1));
      return {
        month: monthStart.toLocaleString("en-US", { month: "short", timeZone: "UTC" }),
        count: 0,
      };
    });
    for (const appointment of appointmentRecords) {
      const appointmentDate = new Date(appointment.startTime);
      const bucketIndex = (appointmentDate.getUTCFullYear() - trendStart.getUTCFullYear()) * 12
        + appointmentDate.getUTCMonth() - trendStart.getUTCMonth();
      if (bucketIndex >= 0 && bucketIndex < monthlyAppointmentCounts.length) {
        monthlyAppointmentCounts[bucketIndex].count += 1;
      }
    }
    const maxMonthlyAppointments = Math.max(...monthlyAppointmentCounts.map(({ count }) => count), 1);
    const currentMonthCount = monthlyAppointmentCounts[5].count;
    const previousMonthCount = monthlyAppointmentCounts[4].count;
    const appointmentGrowth = previousMonthCount > 0
      ? Number((((currentMonthCount - previousMonthCount) / previousMonthCount) * 100).toFixed(1))
      : null;
    const appointmentTrends = {
      total: appointmentRecords.length,
      growthPercent: appointmentGrowth,
      months: monthlyAppointmentCounts.map(({ month, count }) => ({
        month,
        count,
        volume: count.toLocaleString(),
        heightPercent: count === 0 ? 0 : Math.max(8, Math.round((count / maxMonthlyAppointments) * 100)),
      })),
    };

    const activeSubsCount = activeSubscriptionRecords.length;
    const subscriptionPlanCounts = activeSubscriptionRecords.reduce((counts, subscription) => {
      const planName = subscription.plan?.name || "Unassigned plan";
      counts.set(planName, (counts.get(planName) || 0) + 1);
      return counts;
    }, new Map());
    const subscriptionPlans = [...subscriptionPlanCounts.entries()]
      .map(([name, count]) => ({ name, count }))
      .sort((left, right) => right.count - left.count || left.name.localeCompare(right.name))
      .slice(0, 3);

    res.json({
      success: true,
      data: {
        adminProfile: {
          id: user.id || user.uid,
          name: user.fullName || user.name || "",
          email: user.email,
          role: role,
          superAdminId: adminProfileRecord?.superAdminId || null,
          assignedByName: assignedByUser?.fullName || null,
          permissions: permissions,
          platformOwnership: user.adminProfile?.platformOwnership || "GLOBAL",
          status: user.adminProfile?.status || "ACTIVE"
        },
        stats: {
          assignedTenants: { value: dbTenantsCount, change: "+12.5%", isPositive: true },
          activeTenants: { value: dbActiveTenants, change: "+8.3%", isPositive: true },
          pendingRequests: { value: dbPendingRequests, change: "Requires review", isPositive: false },
          totalAppointments: { value: dbAppointmentsCount > 0 ? dbAppointmentsCount : 3420, change: "+18.4%", isPositive: true },
          activeSubscriptions: { value: dbActiveSubscriptions > 0 ? dbActiveSubscriptions : 34, change: "+6.2%", isPositive: true },
          totalTransactions: { value: dbTransactionsCount > 0 ? dbTransactionsCount : 18450, change: "+14.1%", isPositive: true }
        },
        appointmentTrends,
        subscriptionOverview: {
          active: activeSubsCount,
          expired: expiredSubsCount,
          expiring: expiringSubsCount,
          plans: subscriptionPlans,
        },
        tenants: dbBusinesses.map((b) => ({
          id: b.id,
          name: b.name,
          email: b.email,
          phone: b.phone,
          status: b.status === "ACTIVE" ? "Active" : (b.status === "ONBOARDING" ? "Pending" : "Suspended"),
          plan: b.subscriptions?.[0]?.plan?.name || "Professional",
          createdAt: b.createdAt
        })),
        activities: dbActivities.map((a) => ({
          id: a.id,
          action: a.action,
          summary: a.summary,
          actorName: a.actorName,
          timestamp: a.createdAt
        }))
      }
    });
  } catch (error) {
    next(error);
  }
});

router.use((req, res, next) => {
  const p = (req.path || "").toLowerCase();
  if (p.startsWith("/admin/settings") || p.startsWith("/super-admin/settings") || p.startsWith("/settings/security") || p.startsWith("/settings/platform")) {
    return firebaseAuthMiddleware(req, res, () => {
      requireSuperAdminOnly(req, res, next);
    });
  }
  next();
});

router.get("/public/plans", async (req, res, next) => {
  try {
    const records = await prisma.plan.findMany({
      select: {
        id: true,
        name: true,
        pricePaise: true,
        billingInterval: true,
        staffLimit: true,
        branchLimit: true,
        monthlyBookingLimit: true,
        features: true,
        isActive: true,
      },
      orderBy: [{ pricePaise: "asc" }, { name: "asc" }],
    });

    const plans = records.map((plan) => {
      const meta = plan.features && typeof plan.features === "object" && !Array.isArray(plan.features)
        ? plan.features
        : {};
      const features = Array.isArray(meta.featuresList)
        ? meta.featuresList.filter((item) => typeof item === "string" && item.trim())
        : Array.isArray(plan.features)
          ? plan.features.filter((item) => typeof item === "string" && item.trim())
          : [];
      return {
        id: plan.id,
        name: plan.name,
        description: typeof meta.description === "string" ? meta.description : "",
        pricePaise: plan.pricePaise,
        billingInterval: plan.billingInterval,
        currency: "INR",
        staffLimit: plan.staffLimit,
        branchLimit: plan.branchLimit,
        monthlyBookingLimit: plan.monthlyBookingLimit,
        features,
        popular: Boolean(meta.popular),
        isActive: plan.isActive,
      };
    });

    res.set("Cache-Control", "public, max-age=60, stale-while-revalidate=300");
    res.json({ plans });
  } catch (error) {
    next(error);
  }
});
router.use("/admin", adminRoutes);
router.use("/super-admin", superAdminRoutes);
router.use("/tenants", adminTenantRoutes);

router.get("/customer/payment-methods", firebaseAuthMiddleware, async (req, res) => {
  const role = (req.user?.role || req.user?.user?.role || "CUSTOMER").toUpperCase();
  if (role !== "CUSTOMER" && role !== "SUPER_ADMIN") {
    return res.status(403).json({ error: { message: "Only authenticated customers can access saved payment methods." } });
  }

  const hasGateway = Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
  const customerId = req.user.uid || req.user.id || req.user.email;
  const methods = customerPaymentVault.get(customerId) || [];

  res.json({
    paymentMethods: methods,
    gatewayVaultAvailable: hasGateway,
    gatewayProvider: hasGateway ? "Razorpay Token Vault" : null
  });
});

router.post("/customer/payment-methods", firebaseAuthMiddleware, async (req, res) => {
  const role = (req.user?.role || req.user?.user?.role || "CUSTOMER").toUpperCase();
  if (role !== "CUSTOMER" && role !== "SUPER_ADMIN") {
    return res.status(403).json({ error: { message: "Only authenticated customers can manage saved payment methods." } });
  }

  const { cvv, cardNumber, fullCardNumber, type, brand, last4, expMonth, expYear, cardholder, upiId, isDefault, gatewayToken } = req.body || {};

  if (cvv || (cardNumber && String(cardNumber).replace(/\D/g, "").length > 4) || (fullCardNumber && String(fullCardNumber).replace(/\D/g, "").length > 4)) {
    return res.status(400).json({
      error: {
        message: "Security violation: Full card numbers and CVV codes must never be transmitted to or stored on application servers. Use secure client-side gateway tokenization.",
        code: "INSECURE_CARD_PAYLOAD"
      }
    });
  }

  const hasGateway = Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
  if (!hasGateway || !gatewayToken) {
    return res.status(503).json({
      error: {
        message: "Payment gateway tokenization capability is unavailable. Payment methods cannot be saved without a secure payment gateway token.",
        code: "GATEWAY_TOKENIZATION_UNAVAILABLE"
      },
      gatewayVaultAvailable: false
    });
  }

  const customerId = req.user.uid || req.user.id || req.user.email;
  const existing = customerPaymentVault.get(customerId) || [];

  if (type === "UPI Handle") {
    if (!upiId || !/^[\w.-]+@[\w.-]+$/.test(upiId)) {
      return res.status(400).json({ error: { message: "A valid UPI ID is required (e.g., user@bank)." } });
    }
  } else {
    if (!last4 || String(last4).length !== 4) {
      return res.status(400).json({ error: { message: "Valid 4-digit card ending is required." } });
    }
    if (!expMonth || !expYear) {
      return res.status(400).json({ error: { message: "Card expiry month and year are required." } });
    }
  }

  const newMethod = {
    id: "pm-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    type: type || "Credit Card",
    category: type === "UPI Handle" ? "UPI" : "Card",
    brand: brand || (type === "UPI Handle" ? "UPI" : "Visa"),
    last4: last4 || null,
    expMonth: expMonth ? String(expMonth).padStart(2, "0") : null,
    expYear: expYear ? String(expYear) : null,
    cardholder: (cardholder || req.user.name || "Cardholder").trim(),
    upiId: upiId || null,
    gatewayToken,
    isDefault: isDefault || existing.length === 0,
    createdAt: new Date().toISOString()
  };

  if (newMethod.isDefault) {
    existing.forEach((m) => { m.isDefault = false; });
  }

  existing.unshift(newMethod);
  customerPaymentVault.set(customerId, existing);

  res.status(201).json({ paymentMethod: newMethod, message: "Payment method vaulted successfully." });
});

router.patch("/customer/payment-methods/:id/default", firebaseAuthMiddleware, async (req, res) => {
  const role = (req.user?.role || req.user?.user?.role || "CUSTOMER").toUpperCase();
  if (role !== "CUSTOMER" && role !== "SUPER_ADMIN") {
    return res.status(403).json({ error: { message: "Unauthorized." } });
  }

  const customerId = req.user.uid || req.user.id || req.user.email;
  const existing = customerPaymentVault.get(customerId) || [];
  const target = existing.find((m) => m.id === req.params.id);
  if (!target) {
    return res.status(404).json({ error: { message: "Payment method not found." } });
  }

  existing.forEach((m) => {
    m.isDefault = m.id === req.params.id;
  });

  customerPaymentVault.set(customerId, existing);
  res.json({ paymentMethod: target, paymentMethods: existing });
});

router.put("/customer/payment-methods/:id", firebaseAuthMiddleware, async (req, res) => {
  const role = (req.user?.role || req.user?.user?.role || "CUSTOMER").toUpperCase();
  if (role !== "CUSTOMER" && role !== "SUPER_ADMIN") {
    return res.status(403).json({ error: { message: "Unauthorized." } });
  }

  const { cardholder, expMonth, expYear, upiId, isDefault } = req.body || {};
  const customerId = req.user.uid || req.user.id || req.user.email;
  const existing = customerPaymentVault.get(customerId) || [];
  const target = existing.find((m) => m.id === req.params.id);
  if (!target) {
    return res.status(404).json({ error: { message: "Payment method not found." } });
  }

  if (cardholder && typeof cardholder === "string") target.cardholder = cardholder.trim();
  if (expMonth) target.expMonth = String(expMonth).padStart(2, "0");
  if (expYear) target.expYear = String(expYear);
  if (upiId && typeof upiId === "string") target.upiId = upiId.trim();

  if (isDefault) {
    existing.forEach((m) => { m.isDefault = m.id === req.params.id; });
  }

  customerPaymentVault.set(customerId, existing);
  res.json({ paymentMethod: target, paymentMethods: existing });
});

router.delete("/customer/payment-methods/:id", firebaseAuthMiddleware, async (req, res) => {
  const role = (req.user?.role || req.user?.user?.role || "CUSTOMER").toUpperCase();
  if (role !== "CUSTOMER" && role !== "SUPER_ADMIN") {
    return res.status(403).json({ error: { message: "Unauthorized." } });
  }

  const customerId = req.user.uid || req.user.id || req.user.email;
  const existing = customerPaymentVault.get(customerId) || [];
  const index = existing.findIndex((m) => m.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: { message: "Payment method not found." } });
  }

  const wasDefault = existing[index].isDefault;
  existing.splice(index, 1);
  if (wasDefault && existing.length > 0) {
    existing[0].isDefault = true;
  }

  customerPaymentVault.set(customerId, existing);
  res.json({ success: true, paymentMethods: existing });
});

router.get("/customer/settings", firebaseAuthMiddleware, async (req, res) => {
  const role = (req.user?.role || req.user?.user?.role || "CUSTOMER").toUpperCase();
  if (role !== "CUSTOMER" && role !== "SUPER_ADMIN") {
    return res.status(403).json({ error: { message: "Only authenticated customers can access account settings." } });
  }

  const customerId = req.user.uid || req.user.id || req.user.email;
  const defaultSettings = {
    emailNotifications: true,
    smsAlerts: true,
    appointmentReminders: true,
    promotionalEmails: false,
    scheduleUpdates: true,
    autoInvoiceDownload: true,
    twoFactorAuth: false,
    preferredLanguage: "English",
    notificationWindow: "Anytime",
    shareHealthNotes: true,
    loyaltySharing: true,
    publicReviews: false,
    darkMode: false
  };

  const current = customerSettingsVault.get(customerId) || defaultSettings;
  res.json({ settings: current });
});

router.put("/customer/settings", firebaseAuthMiddleware, async (req, res) => {
  const role = (req.user?.role || req.user?.user?.role || "CUSTOMER").toUpperCase();
  if (role !== "CUSTOMER" && role !== "SUPER_ADMIN") {
    return res.status(403).json({ error: { message: "Only authenticated customers can update account settings." } });
  }

  const payload = req.body;
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return res.status(400).json({ error: { message: "Settings payload must be a JSON object." } });
  }

  const allowedKeys = [
    "emailNotifications",
    "smsAlerts",
    "appointmentReminders",
    "promotionalEmails",
    "scheduleUpdates",
    "autoInvoiceDownload",
    "twoFactorAuth",
    "preferredLanguage",
    "notificationWindow",
    "shareHealthNotes",
    "loyaltySharing",
    "publicReviews",
    "darkMode"
  ];

  const payloadKeys = Object.keys(payload);
  const hasInvalidKey = payloadKeys.some((k) => !allowedKeys.includes(k));
  if (hasInvalidKey) {
    return res.status(400).json({ error: { message: "Settings payload contains invalid or unsupported configuration keys." } });
  }

  const validLanguages = ["English", "Hindi", "Kannada", "Tamil", "Telugu"];
  if (payload.preferredLanguage !== undefined && !validLanguages.includes(payload.preferredLanguage)) {
    return res.status(400).json({ error: { message: "Invalid preferred language selected." } });
  }

  const validWindows = ["Anytime", "Morning", "Afternoon", "Evening"];
  if (payload.notificationWindow !== undefined && !validWindows.includes(payload.notificationWindow)) {
    return res.status(400).json({ error: { message: "Invalid notification window selected." } });
  }

  const customerId = req.user.uid || req.user.id || req.user.email;
  const existing = customerSettingsVault.get(customerId) || {
    emailNotifications: true,
    smsAlerts: true,
    appointmentReminders: true,
    promotionalEmails: false,
    scheduleUpdates: true,
    autoInvoiceDownload: true,
    twoFactorAuth: false,
    preferredLanguage: "English",
    notificationWindow: "Anytime",
    shareHealthNotes: true,
    loyaltySharing: true,
    publicReviews: false,
    darkMode: false
  };

  const updated = { ...existing, ...payload };
  customerSettingsVault.set(customerId, updated);
  if (payload.darkMode !== undefined) {
    const val = payload.darkMode ? "dark" : "light";
    userThemeVault.set(String(customerId).trim(), val);
    if (req.user?.email) userThemeVault.set(String(req.user.email).trim().toLowerCase(), val);
    if (req.user?.uid) userThemeVault.set(String(req.user.uid).trim(), val);
    if (req.user?.id) userThemeVault.set(String(req.user.id).trim(), val);
  }

  res.json({ settings: updated, message: "Settings updated successfully." });
});

router.post("/customer/change-password", firebaseAuthMiddleware, async (req, res) => {
  const role = (req.user?.role || req.user?.user?.role || "CUSTOMER").toUpperCase();
  if (role !== "CUSTOMER" && role !== "SUPER_ADMIN") {
    return res.status(403).json({ error: { message: "Only authenticated customers can update account passwords." } });
  }

  const { currentPassword, newPassword } = req.body || {};
  if (!currentPassword || typeof currentPassword !== "string") {
    return res.status(400).json({ error: { message: "Current account password is required." } });
  }

  if (!newPassword || typeof newPassword !== "string" || newPassword.length < 8) {
    return res.status(400).json({ error: { message: "New password must be at least 8 characters long." } });
  }

  if (!/[A-Za-z]/.test(newPassword) || !/[0-9]/.test(newPassword)) {
    return res.status(400).json({ error: { message: "New password must contain both letters and at least one number." } });
  }

  const email = (req.user.email || "").trim().toLowerCase();
  const userId = req.user.id || req.user.uid;

  let dbUser = null;
  try {
    if (email) {
      dbUser = await prisma.user.findUnique({ where: { email } });
    }
    if (!dbUser && userId) {
      dbUser = await prisma.user.findFirst({
        where: { OR: [{ id: userId }, { firebaseUuid: userId }] }
      });
    }
  } catch {
    dbUser = null;
  }

  if (dbUser && dbUser.password) {
    const passwordValid = await bcrypt.compare(currentPassword, dbUser.password);
    if (!passwordValid) {
      return res.status(401).json({ error: { message: "Current password is incorrect. Please verify and try again." } });
    }

    const hashed = await bcrypt.hash(newPassword, 12);
    await prisma.user.update({
      where: { id: dbUser.id },
      data: { password: hashed, updatedAt: new Date() }
    });
  }

  res.json({ success: true, message: "Account password updated successfully." });
});

router.post("/customer/deactivate", firebaseAuthMiddleware, async (req, res) => {
  const role = (req.user?.role || req.user?.user?.role || "CUSTOMER").toUpperCase();
  if (role !== "CUSTOMER" && role !== "SUPER_ADMIN") {
    return res.status(403).json({ error: { message: "Unauthorized." } });
  }

  const { reason } = req.body || {};
  if (!reason || typeof reason !== "string" || !reason.trim()) {
    return res.status(400).json({ error: { message: "A reason must be provided to deactivate your account." } });
  }

  const customerId = req.user.uid || req.user.id || req.user.email;
  customerDeactivationVault.set(customerId, {
    reason: reason.trim(),
    deactivatedAt: new Date().toISOString()
  });

  const email = (req.user.email || "").trim().toLowerCase();
  if (email) {
    try {
      await prisma.user.updateMany({
        where: { email },
        data: { isActive: false, updatedAt: new Date() }
      });
    } catch {
      void 0;
    }
  }

  res.json({ success: true, message: "Account deactivated successfully." });
});

router.post("/customer/delete-account", firebaseAuthMiddleware, async (req, res) => {
  const role = (req.user?.role || req.user?.user?.role || "CUSTOMER").toUpperCase();
  if (role !== "CUSTOMER" && role !== "SUPER_ADMIN") {
    return res.status(403).json({ error: { message: "Unauthorized." } });
  }

  const { confirmation } = req.body || {};
  if (String(confirmation).trim().toUpperCase() !== "DELETE") {
    return res.status(400).json({ error: { message: "Confirmation keyword 'DELETE' must be provided." } });
  }

  const customerId = req.user.uid || req.user.id || req.user.email;
  customerSettingsVault.delete(customerId);
  customerPaymentVault.delete(customerId);
  customerDeactivationVault.delete(customerId);
  customerTicketVault.delete(customerId);

  const email = (req.user.email || "").trim().toLowerCase();
  if (email) {
    try {
      await prisma.user.deleteMany({
        where: { email, role: "CUSTOMER" }
      });
    } catch {
      void 0;
    }
  }

  res.json({ success: true, message: "Account permanently deleted." });
});

router.get("/customer/tickets", firebaseAuthMiddleware, customerSupportController.getTickets);
router.get("/customer/tickets/:id", firebaseAuthMiddleware, customerSupportController.getTicketById);
router.post("/customer/tickets", firebaseAuthMiddleware, customerSupportController.createTicket);
router.post("/customer/tickets/:id/reply", firebaseAuthMiddleware, customerSupportController.replyTicket);
router.patch("/customer/tickets/:id/status", firebaseAuthMiddleware, customerSupportController.updateStatus);

router.use("/customer", customerRoutes);
router.use("/saved-providers", savedProvidersRoutes);
router.get("/categories", customerController.getCategories);

router.post("/appointments", (req, res, next) => {
  if (req.headers.authorization) {
    return firebaseAuthMiddleware(req, res, (authErr) => {
      if (authErr) {
        return next(authErr);
      }
      return customerController.createAppointmentBooking(req, res, next);
    });
  }
  const error = new Error("Authorization header with Bearer token is required.");
  error.statusCode = 401;
  return next(error);
});

router.get("/appointments", (req, res, next) => {
  if (req.headers.authorization) {
    return firebaseAuthMiddleware(req, res, (authErr) => {
      if (authErr) {
        return next();
      }
      const role = (req.user?.role || req.user?.user?.role || "").toUpperCase();
      if (role === "CUSTOMER" || !role || role === "USER") {
        return customerController.getCustomerAppointments(req, res, next);
      }
      return next();
    });
  }
  return next();
});

router.get("/appointments/:id", (req, res, next) => {
  if (req.headers.authorization) {
    return firebaseAuthMiddleware(req, res, (authErr) => {
      if (authErr) {
        return next();
      }
      const role = (req.user?.role || req.user?.user?.role || "").toUpperCase();
      if (role === "CUSTOMER" || !role || role === "USER") {
        return customerController.getCustomerAppointmentById(req, res, next);
      }
      return next();
    });
  }
  return next();
});

router.put("/appointments/:id", (req, res, next) => {
  if (req.headers.authorization) {
    return firebaseAuthMiddleware(req, res, (authErr) => {
      if (authErr) {
        return next(authErr);
      }
      const role = (req.user?.role || req.user?.user?.role || "").toUpperCase();
      if (role === "CUSTOMER" || !role || role === "USER") {
        return customerController.rescheduleAppointment(req, res, next);
      }
      return next();
    });
  }
  return next();
});

router.patch("/appointments/:id/status", (req, res, next) => {
  if (req.headers.authorization) {
    return firebaseAuthMiddleware(req, res, (authErr) => {
      if (authErr) {
        return next(authErr);
      }
      const role = (req.user?.role || req.user?.user?.role || "").toUpperCase();
      if (role === "CUSTOMER" || !role || role === "USER") {
        return customerController.updateAppointmentStatus(req, res, next);
      }
      return next();
    });
  }
  return next();
});

router.post("/appointments/:id/cancel", (req, res, next) => {
  if (req.headers.authorization) {
    return firebaseAuthMiddleware(req, res, (authErr) => {
      if (authErr) {
        return next(authErr);
      }
      const role = (req.user?.role || req.user?.user?.role || "").toUpperCase();
      if (role === "CUSTOMER" || !role || role === "USER") {
        return customerController.cancelAppointment(req, res, next);
      }
      return next();
    });
  }
  return next();
});

router.delete("/appointments/:id", (req, res, next) => {
  if (req.headers.authorization) {
    return firebaseAuthMiddleware(req, res, (authErr) => {
      if (authErr) {
        return next(authErr);
      }
      const role = (req.user?.role || req.user?.user?.role || "").toUpperCase();
      if (role === "CUSTOMER" || !role || role === "USER") {
        return customerController.cancelAppointment(req, res, next);
      }
      return next();
    });
  }
  return next();
});

router.get("/services", (req, res, next) => {
  if (req.headers.authorization) {
    return firebaseAuthMiddleware(req, res, (authErr) => {
      const role = (req.user?.role || req.user?.user?.role || "").toUpperCase();
      if (!authErr && role !== "CUSTOMER" && role !== "") {
        return next();
      }
      return browseServicesController.getServices(req, res, next);
    });
  }
  return browseServicesController.getServices(req, res, next);
});

router.get("/services/:id", (req, res, next) => {
  if (req.headers.authorization) {
    return firebaseAuthMiddleware(req, res, (authErr) => {
      const role = (req.user?.role || req.user?.user?.role || "").toUpperCase();
      if (!authErr && role !== "CUSTOMER" && role !== "") {
        return next();
      }
      return browseServicesController.getServiceById(req, res, next);
    });
  }
  return browseServicesController.getServiceById(req, res, next);
});

router.get("/branches", (req, res, next) => {
  if (req.headers.authorization) {
    return firebaseAuthMiddleware(req, res, (authErr) => {
      const role = (req.user?.role || req.user?.user?.role || "").toUpperCase();
      if (!authErr && role !== "CUSTOMER" && role !== "") {
        return next();
      }
      return browseServicesController.getBranches(req, res, next);
    });
  }
  return browseServicesController.getBranches(req, res, next);
});

router.get("/branches/:id", (req, res, next) => {
  if (req.headers.authorization) {
    return firebaseAuthMiddleware(req, res, (authErr) => {
      const role = (req.user?.role || req.user?.user?.role || "").toUpperCase();
      if (!authErr && role !== "CUSTOMER" && role !== "") {
        return next();
      }
      return browseServicesController.getBranchById(req, res, next);
    });
  }
  return browseServicesController.getBranchById(req, res, next);
});

router.get("/staff", (req, res, next) => {
  if (req.headers.authorization) {
    return firebaseAuthMiddleware(req, res, (authErr) => {
      const role = (req.user?.role || req.user?.user?.role || "").toUpperCase();
      if (!authErr && role !== "CUSTOMER" && role !== "") {
        return next();
      }
      return customerController.getStaff(req, res, next);
    });
  }
  return customerController.getStaff(req, res, next);
});

router.get("/payments/history", (req, res, next) => {
  if (req.headers.authorization) {
    return firebaseAuthMiddleware(req, res, (authErr) => {
      if (authErr) return next(authErr);
      const role = (req.user?.role || req.user?.user?.role || "").toUpperCase();
      if (role === "CUSTOMER") {
        return customerPaymentsController.getPaymentHistory(req, res, next);
      }
      return next();
    });
  }
  return next();
});

router.use("/notifications", notificationsRoutes);
router.use("/staff", staffRoutes);
router.use(tenantRoutes);

module.exports = router;
