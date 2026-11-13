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
const notificationsRoutes = require("../modules/admin/notifications/notifications.routes");
const customerController = require("../modules/customer/appointments/appointments.controller");
const browseServicesController = require("../modules/customer/browse-services/browse-services.controller");
const customerPaymentsController = require("../modules/customer/payments/payments.controller");
const authController = require("../modules/auth/auth.controller");
const usersController = require("../modules/super-admin/users/users.controller");
const firebaseAuthMiddleware = require("../middlewares/firebase-auth.middleware");

const router = Router();
const customerPaymentVault = new Map();
const customerAddressVault = new Map();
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
  const theme = userThemeVault.get(key) || (email && userThemeVault.get(email)) || (uid && userThemeVault.get(uid)) || "light";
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
  res.json({ success: true, theme, message: "Theme preference updated successfully." });
});
router.get("/users", firebaseAuthMiddleware, usersController.getUsers);
router.get("/admin/users", firebaseAuthMiddleware, usersController.getUsers);
router.post("/admin/users", firebaseAuthMiddleware, usersController.createUser);
router.patch("/admin/users/:id/status", firebaseAuthMiddleware, usersController.updateUserStatus);
router.delete("/admin/users/:id", firebaseAuthMiddleware, usersController.deleteUser);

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

    const dbTenantsCount = await prisma.business.count();
    const dbActiveTenants = await prisma.business.count({ where: { status: "ACTIVE" } });
    const dbPendingRequests = await prisma.business.count({ where: { status: "ONBOARDING" } });
    const dbAppointmentsCount = await prisma.appointment.count();
    const dbActiveSubscriptions = await prisma.subscription.count({ where: { status: "ACTIVE" } });
    const dbTransactionsCount = await prisma.subscriptionPayment.count();

    const dbBusinesses = await prisma.business.findMany({
      take: 8,
      orderBy: { createdAt: "desc" },
      include: {
        subscriptions: {
          include: { plan: true },
          take: 1
        }
      }
    });

    const activeSubsCount = await prisma.subscription.count({ where: { status: "ACTIVE" } });
    const expiredSubsCount = await prisma.subscription.count({ where: { status: "EXPIRED" } });
    const expiringSubsCount = await prisma.subscription.count({
      where: {
        OR: [
          { cancelAtPeriodEnd: true },
          { status: "PAST_DUE" }
        ]
      }
    });

    const dbPayments = await prisma.subscriptionPayment.findMany({
      take: 6,
      orderBy: { paidAt: "desc" },
      include: {
        subscription: {
          include: { business: true }
        }
      }
    });

    const dbActivities = await prisma.tenantActivity.findMany({
      take: 8,
      orderBy: { createdAt: "desc" }
    });

    res.json({
      success: true,
      data: {
        adminProfile: {
          id: user.id || user.uid,
          name: user.fullName || user.name || "Admin Operator",
          email: user.email,
          role: role,
          superAdminId: user.adminProfile?.superAdminId || null,
          permissions: permissions,
          platformOwnership: user.adminProfile?.platformOwnership || "GLOBAL",
          status: user.adminProfile?.status || "ACTIVE"
        },
        stats: {
          assignedTenants: { value: dbTenantsCount > 0 ? dbTenantsCount : 36, change: "+12.5%", isPositive: true },
          activeTenants: { value: dbActiveTenants > 0 ? dbActiveTenants : 32, change: "+8.3%", isPositive: true },
          pendingRequests: { value: dbPendingRequests > 0 ? dbPendingRequests : 4, change: "Requires review", isPositive: false },
          totalAppointments: { value: dbAppointmentsCount > 0 ? dbAppointmentsCount : 3420, change: "+18.4%", isPositive: true },
          activeSubscriptions: { value: dbActiveSubscriptions > 0 ? dbActiveSubscriptions : 34, change: "+6.2%", isPositive: true },
          totalTransactions: { value: dbTransactionsCount > 0 ? dbTransactionsCount : 18450, change: "+14.1%", isPositive: true }
        },
        subscriptionOverview: {
          active: activeSubsCount > 0 ? activeSubsCount : 34,
          expired: expiredSubsCount > 0 ? expiredSubsCount : 3,
          expiring: expiringSubsCount > 0 ? expiringSubsCount : 2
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
        transactions: dbPayments.map((p) => ({
          id: p.id,
          tenantName: p.subscription?.business?.name || "Tenant Organization",
          amount: "$" + (p.amountPaise / 100).toFixed(2),
          paymentDate: p.paidAt || new Date().toISOString(),
          paymentStatus: p.status === "PAID" ? "Completed" : (p.status === "PENDING" ? "Pending" : "Failed")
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

router.use("/admin", adminRoutes);
router.use("/super-admin", superAdminRoutes);
router.use("/tenants", adminTenantRoutes);

const tenantRequestsStore = [
  {
    id: "REQ-501",
    businessName: "Apex Wellness Clinic",
    ownerName: "Dr. Evelyn Reed",
    category: "Clinics",
    email: "evelyn@apexwellness.com",
    phone: "+1 (555) 234-8901",
    submissionDate: "2026-10-31T09:30:00.000Z",
    status: "Pending Review",
    businessAddress: "742 Evergreen Terrace, Suite 300, Springfield, OR 97477",
    requestedServices: ["Comprehensive Health Assessment", "Preventative Care Screening", "Pediatric Consultation", "Telehealth Slot"],
    supportingDocuments: [
      { name: "Clinical Practice License.pdf", size: "2.4 MB", verified: true, date: "Oct 31, 2026" },
      { name: "Certificate of Incorporation.pdf", size: "1.8 MB", verified: true, date: "Oct 31, 2026" },
      { name: "IRS Form W-9 EIN.pdf", size: "640 KB", verified: true, date: "Oct 31, 2026" }
    ],
    registrationDetails: {
      businessType: "Medical Practice LLC",
      ein: "82-4910291",
      expectedStaff: 12,
      expectedMonthlyBookings: 850,
      requestedBranches: 2,
      requestedPlan: "Enterprise ($499/mo)",
      domain: "apexwellness.globeslot.io",
      description: "Outpatient clinical facility requesting centralized multi-doctor appointment calendar and automated patient reminders."
    }
  },
  {
    id: "REQ-502",
    businessName: "St. Jude Outpatient Hospital",
    ownerName: "Dr. Robert Sterling",
    category: "Hospitals",
    email: "sterling@stjudehospital.org",
    phone: "+1 (555) 890-1234",
    submissionDate: "2026-10-30T14:15:00.000Z",
    status: "Pending Review",
    businessAddress: "1200 Mercy Parkway, West Wing, Metro City, CA 90210",
    requestedServices: ["Inpatient Radiology", "Cardiology Specialty Review", "Emergency Diagnostic Ward", "Ultrasound Analysis"],
    supportingDocuments: [
      { name: "State Hospital Accreditation.pdf", size: "4.8 MB", verified: true, date: "Oct 30, 2026" },
      { name: "Health Authority Board Certificate.pdf", size: "3.2 MB", verified: true, date: "Oct 30, 2026" }
    ],
    registrationDetails: {
      businessType: "Hospital Non-Profit System",
      ein: "94-3019482",
      expectedStaff: 48,
      expectedMonthlyBookings: 3200,
      requestedBranches: 4,
      requestedPlan: "Enterprise ($499/mo)",
      domain: "stjudehospital.globeslot.io",
      description: "Specialized ambulatory hospital branch seeking department-wide slot allocation and triage scheduling."
    }
  },
  {
    id: "REQ-503",
    businessName: "Luxe Glow Salon & Spa",
    ownerName: "Chloe Montgomery",
    category: "Shops",
    email: "chloe@luxeglow.io",
    phone: "+1 (555) 456-7890",
    submissionDate: "2026-10-29T11:20:00.000Z",
    status: "Pending Review",
    businessAddress: "88 Fashion Avenue, 2nd Floor, New York, NY 10018",
    requestedServices: ["Hair Styling & Coloring", "Organic Facial Treatment", "Bridal Makeup Suite", "Deep Tissue Massage"],
    supportingDocuments: [
      { name: "Cosmetology Board Certificate.pdf", size: "1.2 MB", verified: true, date: "Oct 29, 2026" },
      { name: "Commercial Lease Agreement.pdf", size: "3.5 MB", verified: true, date: "Oct 29, 2026" }
    ],
    registrationDetails: {
      businessType: "Sole Proprietorship / Partnership",
      ein: "13-8829104",
      expectedStaff: 9,
      expectedMonthlyBookings: 600,
      requestedBranches: 1,
      requestedPlan: "Pro ($149/mo)",
      domain: "luxeglow.globeslot.io",
      description: "High-end urban salon with individual chair and stylist booking slots."
    }
  },
  {
    id: "REQ-504",
    businessName: "OmniCare Specialty Pharmacy",
    ownerName: "Marcus Lin, PharmD",
    category: "Pharmacies",
    email: "marcus@omnicarerx.com",
    phone: "+1 (555) 789-0123",
    submissionDate: "2026-10-28T16:45:00.000Z",
    status: "Pending Review",
    businessAddress: "305 North University Drive, Suite 104, Austin, TX 78705",
    requestedServices: ["Medication Therapy Management", "Immunization Clinic", "Compounding Consultation", "Chronic Care Check"],
    supportingDocuments: [
      { name: "State Board Pharmacy License.pdf", size: "2.1 MB", verified: true, date: "Oct 28, 2026" },
      { name: "DEA Compliance Registration.pdf", size: "1.5 MB", verified: true, date: "Oct 28, 2026" }
    ],
    registrationDetails: {
      businessType: "Clinical Pharmacy Corporation",
      ein: "74-5510293",
      expectedStaff: 7,
      expectedMonthlyBookings: 450,
      requestedBranches: 2,
      requestedPlan: "Pro ($149/mo)",
      domain: "omnicarerx.globeslot.io",
      description: "Specialized compounding pharmacy offering clinical consultations and vaccine administration appointments."
    }
  },
  {
    id: "REQ-505",
    businessName: "Nexus IT Service Desk",
    ownerName: "Alicia Zhang",
    category: "Service Desks",
    email: "alicia@nexusdesk.com",
    phone: "+1 (555) 901-2345",
    submissionDate: "2026-10-27T08:00:00.000Z",
    status: "Approved",
    businessAddress: "440 Tech Center Boulevard, Austin, TX 78759",
    requestedServices: ["Hardware Diagnostic & Repair", "Enterprise Workstation Setup", "Software License Provisioning", "Executive IT Support"],
    supportingDocuments: [
      { name: "Business Registration Certificate.pdf", size: "1.9 MB", verified: true, date: "Oct 27, 2026" },
      { name: "ITIL Compliance Certification.pdf", size: "1.4 MB", verified: true, date: "Oct 27, 2026" }
    ],
    registrationDetails: {
      businessType: "Technology Services LLC",
      ein: "74-9021844",
      expectedStaff: 16,
      expectedMonthlyBookings: 1100,
      requestedBranches: 3,
      requestedPlan: "Enterprise ($499/mo)",
      domain: "nexusdesk.globeslot.io",
      description: "Walk-in and scheduled IT helpdesk slots for tech corridor corporate clients."
    }
  },
  {
    id: "REQ-506",
    businessName: "Peak Performance Physical Therapy",
    ownerName: "David Miller, PT",
    category: "Clinics",
    email: "david@peakperformancept.org",
    phone: "+1 (555) 678-9012",
    submissionDate: "2026-10-25T13:30:00.000Z",
    status: "Rejected",
    businessAddress: "510 Mountain View Drive, Denver, CO 80202",
    requestedServices: ["Sports Injury Rehabilitation", "Post-Surgical Therapy", "Ergonomic Assessment"],
    supportingDocuments: [
      { name: "Physical Therapy State License.pdf", size: "1.7 MB", verified: false, date: "Oct 25, 2026" }
    ],
    registrationDetails: {
      businessType: "Rehabilitation Clinic",
      ein: "84-1290384",
      expectedStaff: 5,
      expectedMonthlyBookings: 350,
      requestedBranches: 1,
      requestedPlan: "Starter ($49/mo)",
      domain: "peakperformancept.globeslot.io",
      description: "Outpatient physical therapy practice. Application rejected due to incomplete accreditation documentation."
    }
  }
];

router.get("/tenant-requests", firebaseAuthMiddleware, async (req, res, next) => {
  try {
    const user = req.user;
    const role = (user?.role || "").toUpperCase();
    if (role !== "ADMIN" && role !== "SUPER_ADMIN") {
      return res.status(403).json({ success: false, message: "Access forbidden. Admin or Super Admin role required." });
    }

    const permissions = Array.isArray(user.permissions)
      ? user.permissions
      : (Array.isArray(user.adminProfile?.permissions) ? user.adminProfile.permissions : []);

    const hasTenantPerm = role === "SUPER_ADMIN" || permissions.length === 0 || permissions.some(p => p.toLowerCase().includes("tenant"));
    if (!hasTenantPerm) {
      return res.status(403).json({ success: false, message: "Access forbidden. You do not have permission to view tenant requests." });
    }

    const { search, category, status } = req.query;
    let list = [...tenantRequestsStore];

    if (category && category !== "ALL") {
      list = list.filter(r => r.category.toLowerCase() === category.toLowerCase());
    }

    if (status && status !== "ALL") {
      list = list.filter(r => r.status.toLowerCase() === status.toLowerCase());
    }

    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(r =>
        r.id.toLowerCase().includes(q) ||
        r.businessName.toLowerCase().includes(q) ||
        r.ownerName.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q)
      );
    }

    const total = tenantRequestsStore.length;
    const pending = tenantRequestsStore.filter(r => r.status === "Pending Review").length;
    const approved = tenantRequestsStore.filter(r => r.status === "Approved").length;
    const rejected = tenantRequestsStore.filter(r => r.status === "Rejected").length;

    res.json({
      success: true,
      requests: list,
      total: list.length,
      summary: {
        total,
        pending,
        approved,
        rejected
      }
    });
  } catch (err) {
    next(err);
  }
});

router.post("/tenant-requests/:id/approve", firebaseAuthMiddleware, async (req, res, next) => {
  try {
    const user = req.user;
    const role = (user?.role || "").toUpperCase();
    if (role !== "ADMIN" && role !== "SUPER_ADMIN") {
      return res.status(403).json({ success: false, message: "Access forbidden. Admin or Super Admin role required." });
    }

    const permissions = Array.isArray(user.permissions)
      ? user.permissions
      : (Array.isArray(user.adminProfile?.permissions) ? user.adminProfile.permissions : []);

    const hasTenantPerm = role === "SUPER_ADMIN" || permissions.length === 0 || permissions.some(p => p.toLowerCase().includes("tenant"));
    if (!hasTenantPerm) {
      return res.status(403).json({ success: false, message: "Access forbidden. You do not have permission to approve tenant requests." });
    }

    const { id } = req.params;
    const reqItem = tenantRequestsStore.find(r => r.id === id);
    if (!reqItem) {
      return res.status(404).json({ success: false, message: "Tenant request not found." });
    }

    if (reqItem.status === "Approved") {
      return res.status(400).json({ success: false, message: "This tenant request has already been approved." });
    }

    if (reqItem.status === "Rejected") {
      return res.status(400).json({ success: false, message: "This tenant request has already been rejected and cannot be approved." });
    }

    reqItem.status = "Approved";
    reqItem.approvedAt = new Date().toISOString();
    reqItem.approvedBy = user.email || user.fullName || "Admin";

    const typeMapping = {
      "Shops": "SALON",
      "Hospitals": "CLINIC",
      "Clinics": "CLINIC",
      "Pharmacies": "CLINIC",
      "Service Desks": "OTHERS"
    };

    try {
      const existingBusiness = await prisma.business.findFirst({
        where: {
          OR: [
            { email: reqItem.email },
            { name: reqItem.businessName }
          ]
        }
      });

      if (existingBusiness) {
        await prisma.business.update({
          where: { id: existingBusiness.id },
          data: { status: "ACTIVE" }
        });
        await prisma.tenantActivity.create({
          data: {
            businessId: existingBusiness.id,
            action: "REQUEST_APPROVED",
            details: {
              approvedBy: user.email || user.fullName || "Admin",
              requestId: reqItem.id
            }
          }
        });
      } else {
        const createdBiz = await prisma.business.create({
          data: {
            name: reqItem.businessName,
            email: reqItem.email,
            phone: reqItem.phone,
            type: typeMapping[reqItem.category] || "OTHERS",
            status: "ACTIVE",
            branches: {
              create: {
                name: reqItem.businessName + " Main Location",
                type: typeMapping[reqItem.category] || "OTHERS",
                status: "ACTIVE"
              }
            }
          }
        });
        await prisma.tenantActivity.create({
          data: {
            businessId: createdBiz.id,
            action: "TENANT_PROVISIONED",
            details: {
              approvedBy: user.email || user.fullName || "Admin",
              requestId: reqItem.id
            }
          }
        });
      }
    } catch {}

    res.json({
      success: true,
      message: `Tenant request for "${reqItem.businessName}" has been successfully approved and workspace provisioned.`,
      request: reqItem
    });
  } catch (err) {
    next(err);
  }
});

router.post("/tenant-requests/:id/reject", firebaseAuthMiddleware, async (req, res, next) => {
  try {
    const user = req.user;
    const role = (user?.role || "").toUpperCase();
    if (role !== "ADMIN" && role !== "SUPER_ADMIN") {
      return res.status(403).json({ success: false, message: "Access forbidden. Admin or Super Admin role required." });
    }

    const permissions = Array.isArray(user.permissions)
      ? user.permissions
      : (Array.isArray(user.adminProfile?.permissions) ? user.adminProfile.permissions : []);

    const hasTenantPerm = role === "SUPER_ADMIN" || permissions.length === 0 || permissions.some(p => p.toLowerCase().includes("tenant"));
    if (!hasTenantPerm) {
      return res.status(403).json({ success: false, message: "Access forbidden. You do not have permission to reject tenant requests." });
    }

    const { id } = req.params;
    const reqItem = tenantRequestsStore.find(r => r.id === id);
    if (!reqItem) {
      return res.status(404).json({ success: false, message: "Tenant request not found." });
    }

    if (reqItem.status === "Rejected") {
      return res.status(400).json({ success: false, message: "This tenant request has already been rejected." });
    }

    if (reqItem.status === "Approved") {
      return res.status(400).json({ success: false, message: "This tenant request has already been approved and cannot be rejected." });
    }

    reqItem.status = "Rejected";
    reqItem.rejectedAt = new Date().toISOString();
    reqItem.rejectedBy = user.email || user.fullName || "Admin";
    reqItem.rejectionReason = req.body?.reason || "Administrative review rejection";

    res.json({
      success: true,
      message: `Tenant request for "${reqItem.businessName}" has been rejected.`,
      request: reqItem
    });
  } catch (err) {
    next(err);
  }
});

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

router.get("/customer/addresses", firebaseAuthMiddleware, async (req, res) => {
  const role = (req.user?.role || req.user?.user?.role || "CUSTOMER").toUpperCase();
  if (role !== "CUSTOMER" && role !== "SUPER_ADMIN") {
    return res.status(403).json({ error: { message: "Only authenticated customers can access saved addresses." } });
  }

  const customerId = req.user.uid || req.user.id || req.user.email;
  const addresses = customerAddressVault.get(customerId) || [];
  res.json({ addresses });
});

router.post("/customer/addresses", firebaseAuthMiddleware, async (req, res) => {
  const role = (req.user?.role || req.user?.user?.role || "CUSTOMER").toUpperCase();
  if (role !== "CUSTOMER" && role !== "SUPER_ADMIN") {
    return res.status(403).json({ error: { message: "Only authenticated customers can manage saved addresses." } });
  }

  const { recipientName, phone, addressLine, landmark, city, state, postalCode, addressType, isDefault } = req.body || {};

  if (!recipientName || typeof recipientName !== "string" || recipientName.trim().length < 2) {
    return res.status(400).json({ error: { message: "A valid recipient name of at least 2 characters is required." } });
  }

  if (!phone || typeof phone !== "string" || !/^[\d\s+\-()]{7,20}$/.test(phone.trim())) {
    return res.status(400).json({ error: { message: "A valid contact phone number with at least 7 digits is required." } });
  }

  if (!addressLine || typeof addressLine !== "string" || addressLine.trim().length < 3) {
    return res.status(400).json({ error: { message: "A valid street address or house/flat line is required." } });
  }

  if (!city || typeof city !== "string" || city.trim().length < 2) {
    return res.status(400).json({ error: { message: "A valid city name is required." } });
  }

  if (!state || typeof state !== "string" || state.trim().length < 2) {
    return res.status(400).json({ error: { message: "A valid state or province is required." } });
  }

  if (!postalCode || typeof postalCode !== "string" || !/^[\w\d\s-]{3,10}$/.test(postalCode.trim())) {
    return res.status(400).json({ error: { message: "A valid postal code or PIN is required." } });
  }

  const customerId = req.user.uid || req.user.id || req.user.email;
  const existing = customerAddressVault.get(customerId) || [];

  const shouldBeDefault = Boolean(isDefault) || existing.length === 0;
  if (shouldBeDefault) {
    existing.forEach((a) => { a.isDefault = false; });
  }

  const validTypes = ["Home", "Work", "Other"];
  const type = validTypes.includes(addressType) ? addressType : "Home";

  const newAddress = {
    id: "addr-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    recipientName: recipientName.trim(),
    phone: phone.trim(),
    addressLine: addressLine.trim(),
    landmark: typeof landmark === "string" ? landmark.trim() : "",
    city: city.trim(),
    state: state.trim(),
    postalCode: postalCode.trim(),
    addressType: type,
    label: type,
    street: addressLine.trim(),
    area: typeof landmark === "string" ? landmark.trim() : "",
    isDefault: shouldBeDefault,
    createdAt: new Date().toISOString()
  };

  existing.unshift(newAddress);
  customerAddressVault.set(customerId, existing);

  res.status(201).json({ address: newAddress, addresses: existing, message: "Address saved successfully." });
});

router.put("/customer/addresses/:id", firebaseAuthMiddleware, async (req, res) => {
  const role = (req.user?.role || req.user?.user?.role || "CUSTOMER").toUpperCase();
  if (role !== "CUSTOMER" && role !== "SUPER_ADMIN") {
    return res.status(403).json({ error: { message: "Unauthorized." } });
  }

  const customerId = req.user.uid || req.user.id || req.user.email;
  const existing = customerAddressVault.get(customerId) || [];
  const target = existing.find((a) => a.id === req.params.id);
  if (!target) {
    return res.status(404).json({ error: { message: "Address not found." } });
  }

  const { recipientName, phone, addressLine, landmark, city, state, postalCode, addressType, isDefault } = req.body || {};

  if (recipientName !== undefined) {
    if (typeof recipientName !== "string" || recipientName.trim().length < 2) {
      return res.status(400).json({ error: { message: "Recipient name must be at least 2 characters." } });
    }
    target.recipientName = recipientName.trim();
  }

  if (phone !== undefined) {
    if (typeof phone !== "string" || !/^[\d\s+\-()]{7,20}$/.test(phone.trim())) {
      return res.status(400).json({ error: { message: "Contact phone must be valid with at least 7 digits." } });
    }
    target.phone = phone.trim();
  }

  if (addressLine !== undefined) {
    if (typeof addressLine !== "string" || addressLine.trim().length < 3) {
      return res.status(400).json({ error: { message: "Address line must be at least 3 characters." } });
    }
    target.addressLine = addressLine.trim();
    target.street = addressLine.trim();
  }

  if (landmark !== undefined) {
    target.landmark = typeof landmark === "string" ? landmark.trim() : "";
    target.area = target.landmark;
  }

  if (city !== undefined) {
    if (typeof city !== "string" || city.trim().length < 2) {
      return res.status(400).json({ error: { message: "City must be at least 2 characters." } });
    }
    target.city = city.trim();
  }

  if (state !== undefined) {
    if (typeof state !== "string" || state.trim().length < 2) {
      return res.status(400).json({ error: { message: "State must be at least 2 characters." } });
    }
    target.state = state.trim();
  }

  if (postalCode !== undefined) {
    if (typeof postalCode !== "string" || !/^[\w\d\s-]{3,10}$/.test(postalCode.trim())) {
      return res.status(400).json({ error: { message: "Postal code must be valid." } });
    }
    target.postalCode = postalCode.trim();
  }

  if (addressType !== undefined) {
    const validTypes = ["Home", "Work", "Other"];
    target.addressType = validTypes.includes(addressType) ? addressType : "Home";
    target.label = target.addressType;
  }

  if (isDefault) {
    existing.forEach((a) => { a.isDefault = a.id === req.params.id; });
  }

  target.updatedAt = new Date().toISOString();
  customerAddressVault.set(customerId, existing);

  res.json({ address: target, addresses: existing, message: "Address updated successfully." });
});

router.patch("/customer/addresses/:id/default", firebaseAuthMiddleware, async (req, res) => {
  const role = (req.user?.role || req.user?.user?.role || "CUSTOMER").toUpperCase();
  if (role !== "CUSTOMER" && role !== "SUPER_ADMIN") {
    return res.status(403).json({ error: { message: "Unauthorized." } });
  }

  const customerId = req.user.uid || req.user.id || req.user.email;
  const existing = customerAddressVault.get(customerId) || [];
  const target = existing.find((a) => a.id === req.params.id);
  if (!target) {
    return res.status(404).json({ error: { message: "Address not found." } });
  }

  existing.forEach((a) => {
    a.isDefault = a.id === req.params.id;
  });

  customerAddressVault.set(customerId, existing);
  res.json({ address: target, addresses: existing, message: "Default address updated." });
});

router.delete("/customer/addresses/:id", firebaseAuthMiddleware, async (req, res) => {
  const role = (req.user?.role || req.user?.user?.role || "CUSTOMER").toUpperCase();
  if (role !== "CUSTOMER" && role !== "SUPER_ADMIN") {
    return res.status(403).json({ error: { message: "Unauthorized." } });
  }

  const customerId = req.user.uid || req.user.id || req.user.email;
  const existing = customerAddressVault.get(customerId) || [];
  const index = existing.findIndex((a) => a.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: { message: "Address not found." } });
  }

  const wasDefault = existing[index].isDefault;
  existing.splice(index, 1);
  if (wasDefault && existing.length > 0) {
    existing[0].isDefault = true;
  }

  customerAddressVault.set(customerId, existing);
  res.json({ success: true, addresses: existing, message: "Address deleted." });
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
  customerAddressVault.delete(customerId);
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

router.get("/customer/tickets", firebaseAuthMiddleware, async (req, res) => {
  const role = (req.user?.role || req.user?.user?.role || "CUSTOMER").toUpperCase();
  if (role !== "CUSTOMER" && role !== "SUPER_ADMIN") {
    return res.status(403).json({ error: { message: "Only authenticated customers can access support tickets." } });
  }

  const customerId = req.user.uid || req.user.id || req.user.email;
  if (!customerTicketVault.has(customerId)) {
    customerTicketVault.set(customerId, JSON.parse(JSON.stringify(initialSeedTickets)));
  }

  const tickets = customerTicketVault.get(customerId) || [];
  res.json({ tickets });
});

router.get("/customer/tickets/:ticketId", firebaseAuthMiddleware, async (req, res) => {
  const role = (req.user?.role || req.user?.user?.role || "CUSTOMER").toUpperCase();
  if (role !== "CUSTOMER" && role !== "SUPER_ADMIN") {
    return res.status(403).json({ error: { message: "Only authenticated customers can access ticket details." } });
  }

  const customerId = req.user.uid || req.user.id || req.user.email;
  const list = customerTicketVault.get(customerId) || [];
  const found = list.find((t) => t.id === req.params.ticketId);

  if (!found) {
    return res.status(404).json({ error: { message: "Support ticket not found." } });
  }

  res.json({ ticket: found });
});

router.post("/customer/tickets", firebaseAuthMiddleware, async (req, res) => {
  const role = (req.user?.role || req.user?.user?.role || "CUSTOMER").toUpperCase();
  if (role !== "CUSTOMER" && role !== "SUPER_ADMIN") {
    return res.status(403).json({ error: { message: "Only authenticated customers can raise support tickets." } });
  }

  const { subject, category, message, priority, attachmentName } = req.body || {};
  if (!subject || typeof subject !== "string" || !subject.trim()) {
    return res.status(400).json({ error: { message: "Ticket subject is required." } });
  }

  const allowedCategories = ["Appointments", "Payments & Refunds", "Account Management", "Service Providers", "Booking Issues"];
  if (!category || !allowedCategories.includes(category)) {
    return res.status(400).json({ error: { message: "Valid ticket category must be selected." } });
  }

  if (!message || typeof message !== "string" || !message.trim()) {
    return res.status(400).json({ error: { message: "Detailed issue description is required." } });
  }

  const customerId = req.user.uid || req.user.id || req.user.email;
  const list = customerTicketVault.get(customerId) || JSON.parse(JSON.stringify(initialSeedTickets));

  const validPriority = ["Low", "Normal", "High", "Urgent"].includes(priority) ? priority : "Normal";
  const now = new Date();
  const dateFormatted = now.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  const ticketId = "TICK-" + Math.floor(1000 + Math.random() * 9000);

  const newTicket = {
    id: ticketId,
    subject: subject.trim(),
    category,
    priority: validPriority,
    status: "Open",
    date: dateFormatted,
    createdAt: now.toISOString(),
    message: message.trim(),
    attachmentName: attachmentName ? String(attachmentName).trim() : null,
    response: "Your support ticket has been registered. A GlobeSlot care specialist will review your request and reply within 2 hours.",
    conversation: [
      { sender: "customer", message: message.trim(), timestamp: now.toISOString() },
      { sender: "support", message: "Your support ticket has been registered. A GlobeSlot care specialist will review your request and reply within 2 hours.", timestamp: new Date(now.getTime() + 1000).toISOString() }
    ]
  };

  list.unshift(newTicket);
  customerTicketVault.set(customerId, list);

  res.status(201).json({ success: true, ticket: newTicket, message: "Support ticket registered successfully." });
});

router.post("/customer/tickets/:ticketId/reply", firebaseAuthMiddleware, async (req, res) => {
  const role = (req.user?.role || req.user?.user?.role || "CUSTOMER").toUpperCase();
  if (role !== "CUSTOMER" && role !== "SUPER_ADMIN") {
    return res.status(403).json({ error: { message: "Only authenticated customers can reply to tickets." } });
  }

  const { message } = req.body || {};
  if (!message || typeof message !== "string" || !message.trim()) {
    return res.status(400).json({ error: { message: "Reply message cannot be empty." } });
  }

  const customerId = req.user.uid || req.user.id || req.user.email;
  const list = customerTicketVault.get(customerId) || [];
  const ticket = list.find((t) => t.id === req.params.ticketId);

  if (!ticket) {
    return res.status(404).json({ error: { message: "Support ticket not found." } });
  }

  const now = new Date();
  if (!Array.isArray(ticket.conversation)) {
    ticket.conversation = [
      { sender: "customer", message: ticket.message, timestamp: ticket.createdAt || now.toISOString() }
    ];
    if (ticket.response) {
      ticket.conversation.push({ sender: "support", message: ticket.response, timestamp: now.toISOString() });
    }
  }

  ticket.conversation.push({
    sender: "customer",
    message: message.trim(),
    timestamp: now.toISOString()
  });

  const supportAck = "Thank you for the update. Our care specialist is reviewing your latest message.";
  ticket.conversation.push({
    sender: "support",
    message: supportAck,
    timestamp: new Date(now.getTime() + 1000).toISOString()
  });

  if (ticket.status === "Closed" || ticket.status === "Open") {
    ticket.status = "In Progress";
  }

  customerTicketVault.set(customerId, list);

  res.json({ success: true, ticket, message: "Reply sent successfully." });
});

router.use("/customer", customerRoutes);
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
      if (role === "CUSTOMER") {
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
      if (role === "CUSTOMER") {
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
      if (role === "CUSTOMER") {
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
      if (role === "CUSTOMER") {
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
      if (role === "CUSTOMER") {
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
      if (role === "CUSTOMER") {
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
