const prisma = require("../../../lib/prisma");

const SEED_REQUESTS = [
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

const categoryTypeMap = {
  Shops: "SALON",
  Hospitals: "CLINIC",
  Clinics: "CLINIC",
  Pharmacies: "CLINIC",
  "Service Desks": "OTHERS"
};

const typeCategoryMap = {
  SALON: "Shops",
  CLINIC: "Clinics",
  OTHERS: "Service Desks"
};

function checkTenantPermission(user) {
  const role = (user?.role || "").toUpperCase();
  if (role !== "ADMIN" && role !== "SUPER_ADMIN") {
    const err = new Error("Access forbidden. Admin role required.");
    err.statusCode = 403;
    throw err;
  }
  const permissions = Array.isArray(user?.permissions)
    ? user.permissions
    : Array.isArray(user?.adminProfile?.permissions)
    ? user.adminProfile.permissions
    : [];
  const hasTenantPerm =
    role === "SUPER_ADMIN" ||
    permissions.length === 0 ||
    permissions.some((p) => typeof p === "string" && p.toLowerCase().includes("tenant"));
  if (!hasTenantPerm) {
    const err = new Error("Access forbidden. You do not have permission to manage tenant requests.");
    err.statusCode = 403;
    throw err;
  }
  return { role, permissions };
}

function getAdminTenantScope(user) {
  const role = (user?.role || "").toUpperCase();
  const platformOwnership =
    user?.adminProfile?.platformOwnership || user?.platformOwnership || "Global Platform Operations";
  const isGlobal =
    role === "SUPER_ADMIN" ||
    !platformOwnership ||
    platformOwnership.toLowerCase().includes("global") ||
    platformOwnership.toLowerCase() === "all";
  return { isGlobal, platformOwnership, role };
}

function isRequestAssignedToAdmin(reqItem, user, isGlobal, platformOwnership) {
  if (isGlobal) return true;
  if (!platformOwnership) return false;
  const pLower = platformOwnership.toLowerCase().trim();
  const reqId = (reqItem.id || "").toLowerCase();
  const bName = (reqItem.businessName || "").toLowerCase();
  const bId = (reqItem.businessId || "").toLowerCase();
  const bCat = (reqItem.category || "").toLowerCase();
  return (
    reqId === pLower ||
    bId === pLower ||
    bName.includes(pLower) ||
    pLower.includes(bName) ||
    bCat.includes(pLower) ||
    pLower.includes(bCat)
  );
}

function mapBusinessToTenantRequest(business) {
  const settings = business.settings || {};
  const storedReq = settings.tenantRequest || {};
  const cat = settings.category || typeCategoryMap[business.type] || "Clinics";
  const sub = business.subscriptions?.[0];
  const planName = sub?.plan?.name || storedReq.plan || "Pro";
  const ownerMember = business.members?.find((m) => m.role === "OWNER");
  const owner = ownerMember?.user || business.members?.[0]?.user;
  const ownerName = storedReq.ownerName || owner?.fullName || business.name + " Owner";
  const phone = business.phone && business.phone !== "Not provided" ? business.phone : (storedReq.phone || "+1 (555) 019-2834");
  const email = business.email || owner?.email || ("contact@" + business.name.toLowerCase().replace(/[^a-z0-9]/g, "") + ".com");
  const submissionDate = storedReq.submissionDate || (business.createdAt ? new Date(business.createdAt).toISOString() : new Date().toISOString());

  let status = storedReq.status;
  if (!status) {
    if (business.status === "ACTIVE") status = "Approved";
    else if (business.status === "SUSPENDED") status = "Rejected";
    else status = "Pending Review";
  }

  const domain = storedReq.registrationDetails?.domain || (business.name.toLowerCase().replace(/[^a-z0-9]/g, "") + ".globeslot.io");

  return {
    id: storedReq.id || business.id,
    businessId: business.id,
    businessName: business.name,
    ownerName,
    category: cat,
    email,
    phone,
    submissionDate,
    status,
    plan: planName,
    businessAddress: storedReq.businessAddress || settings.address || "100 Innovation Parkway, Suite 200",
    requestedServices: storedReq.requestedServices || ["Consultation", "Diagnostic Exam"],
    supportingDocuments: storedReq.supportingDocuments || [
      { name: "Business License.pdf", size: "1.8 MB", verified: true, date: "Oct 2026" }
    ],
    registrationDetails: {
      businessType: storedReq.registrationDetails?.businessType || (business.type === "SALON" ? "Retail Salon Enterprise" : "Healthcare Corporation"),
      ein: storedReq.registrationDetails?.ein || "82-4910291",
      expectedStaff: storedReq.registrationDetails?.expectedStaff || 10,
      expectedMonthlyBookings: storedReq.registrationDetails?.expectedMonthlyBookings || 500,
      requestedBranches: storedReq.registrationDetails?.requestedBranches || business.branches?.length || 1,
      requestedPlan: storedReq.registrationDetails?.requestedPlan || `${planName} ($149/mo)`,
      domain,
      description: storedReq.registrationDetails?.description || `Tenant onboarding application for ${business.name}.`
    },
    approvedAt: storedReq.approvedAt,
    approvedBy: storedReq.approvedBy,
    rejectedAt: storedReq.rejectedAt,
    rejectedBy: storedReq.rejectedBy,
    rejectionReason: storedReq.rejectionReason,
    recommendation: storedReq.recommendation
  };
}

async function getAllRequestsMerged() {
  const businesses = await prisma.business.findMany({
    include: {
      members: { include: { user: true } },
      subscriptions: { include: { plan: true } },
      branches: true
    }
  });

  const businessRequests = businesses.map(mapBusinessToTenantRequest);
  const businessReqIds = new Set(businessRequests.map((r) => r.id));
  const businessEmails = new Set(businessRequests.map((r) => r.email.toLowerCase()));
  const businessNames = new Set(businessRequests.map((r) => r.businessName.toLowerCase()));

  const unlinkedSeedRequests = SEED_REQUESTS.filter(
    (seed) =>
      !businessReqIds.has(seed.id) &&
      !businessEmails.has(seed.email.toLowerCase()) &&
      !businessNames.has(seed.businessName.toLowerCase())
  );

  return [...businessRequests, ...unlinkedSeedRequests];
}

async function getRequests(user, query = {}) {
  checkTenantPermission(user);
  const { isGlobal, platformOwnership } = getAdminTenantScope(user);

  let list = await getAllRequestsMerged();

  if (!isGlobal) {
    list = list.filter((r) => isRequestAssignedToAdmin(r, user, isGlobal, platformOwnership));
  }

  const { search, category, status, dateRange, sortBy = "submissionDate", sortOrder = "desc", page, limit } = query;

  if (category && category !== "ALL") {
    list = list.filter((r) => (r.category || "").toLowerCase() === category.toLowerCase());
  }

  if (status && status !== "ALL") {
    list = list.filter((r) => (r.status || "").toLowerCase() === status.toLowerCase());
  }

  if (dateRange && dateRange !== "ALL") {
    list = list.filter((r) => {
      const d = r.submissionDate || "";
      if (dateRange === "THIS_MONTH") {
        return d.includes("2026-10") || d.includes("Oct");
      }
      if (dateRange === "LAST_MONTH") {
        return d.includes("2026-09") || d.includes("Sep");
      }
      if (dateRange === "OLDER") {
        return !d.includes("2026-10") && !d.includes("Oct") && !d.includes("2026-09") && !d.includes("Sep");
      }
      return true;
    });
  }

  if (search && search.trim()) {
    const q = search.trim().toLowerCase();
    list = list.filter(
      (r) =>
        (r.id && r.id.toLowerCase().includes(q)) ||
        (r.businessName && r.businessName.toLowerCase().includes(q)) ||
        (r.ownerName && r.ownerName.toLowerCase().includes(q)) ||
        (r.email && r.email.toLowerCase().includes(q)) ||
        (r.category && r.category.toLowerCase().includes(q))
    );
  }

  list.sort((a, b) => {
    let valA = a[sortBy] ?? "";
    let valB = b[sortBy] ?? "";
    if (typeof valA === "string") valA = valA.toLowerCase();
    if (typeof valB === "string") valB = valB.toLowerCase();
    if (valA < valB) return sortOrder === "asc" ? -1 : 1;
    if (valA > valB) return sortOrder === "asc" ? 1 : -1;
    return 0;
  });

  const total = list.length;
  const pending = list.filter((r) => r.status === "Pending Review").length;
  const approved = list.filter((r) => r.status === "Approved").length;
  const rejected = list.filter((r) => r.status === "Rejected").length;

  let paginated = list;
  if (page && limit) {
    const pageNum = Math.max(1, parseInt(page, 10));
    const pageSize = Math.max(1, parseInt(limit, 10));
    paginated = list.slice((pageNum - 1) * pageSize, pageNum * pageSize);
  }

  return {
    requests: paginated,
    total,
    summary: { total, pending, approved, rejected }
  };
}

async function getRequestById(id, user) {
  checkTenantPermission(user);
  const { isGlobal, platformOwnership } = getAdminTenantScope(user);

  const list = await getAllRequestsMerged();
  const reqItem = list.find((r) => r.id === id || r.businessId === id);
  if (!reqItem) {
    const err = new Error("Tenant onboarding request not found.");
    err.statusCode = 404;
    throw err;
  }

  if (!isGlobal && !isRequestAssignedToAdmin(reqItem, user, isGlobal, platformOwnership)) {
    const err = new Error("Access forbidden. You are not authorized to view this tenant request.");
    err.statusCode = 403;
    throw err;
  }

  return reqItem;
}

async function approveRequest(id, user) {
  const { role, permissions } = checkTenantPermission(user);
  const { isGlobal, platformOwnership } = getAdminTenantScope(user);

  const list = await getAllRequestsMerged();
  const reqItem = list.find((r) => r.id === id || r.businessId === id);
  if (!reqItem) {
    const err = new Error("Tenant request not found.");
    err.statusCode = 404;
    throw err;
  }

  if (!isGlobal && !isRequestAssignedToAdmin(reqItem, user, isGlobal, platformOwnership)) {
    const err = new Error("Access forbidden. You are not authorized to manage this tenant request.");
    err.statusCode = 403;
    throw err;
  }

  if (reqItem.status === "Approved") {
    const err = new Error("This tenant request has already been approved.");
    err.statusCode = 400;
    throw err;
  }

  if (reqItem.status === "Rejected") {
    const err = new Error("This tenant request has already been rejected and cannot be approved.");
    err.statusCode = 400;
    throw err;
  }

  const canApprove =
    role === "SUPER_ADMIN" ||
    isGlobal ||
    permissions.some(
      (p) =>
        typeof p === "string" &&
        (p.toLowerCase().includes("approve") ||
          p.toLowerCase().includes("provision") ||
          p.toLowerCase().includes("manage tenant"))
    );

  const adminName = user.fullName || user.name || user.email || "Admin";

  if (!canApprove) {
    reqItem.recommendation = {
      action: "APPROVE",
      recommendedBy: adminName,
      recommendedAt: new Date().toISOString(),
      note: "Admin verified documents and recommended workspace approval for Super Admin finalization."
    };

    if (reqItem.businessId) {
      const biz = await prisma.business.findUnique({ where: { id: reqItem.businessId } });
      if (biz) {
        const curSettings = biz.settings || {};
        await prisma.business.update({
          where: { id: biz.id },
          data: {
            settings: {
              ...curSettings,
              tenantRequest: {
                ...(curSettings.tenantRequest || reqItem),
                recommendation: reqItem.recommendation
              }
            }
          }
        });
        await prisma.tenantActivity.create({
          data: {
            businessId: biz.id,
            actorUserId: user.id || null,
            actorName: adminName,
            action: "REQUEST_RECOMMENDED",
            entityType: "TENANT",
            entityId: biz.id,
            summary: `Admin ${adminName} submitted an approval recommendation for Super Admin review.`,
            details: { recommendation: reqItem.recommendation }
          }
        });
      }
    }

    return {
      success: true,
      message: `Tenant request for "${reqItem.businessName}" submitted with approval recommendation for Super Admin finalization.`,
      request: reqItem
    };
  }

  const nowIso = new Date().toISOString();
  reqItem.status = "Approved";
  reqItem.approvedAt = nowIso;
  reqItem.approvedBy = adminName;

  let targetBiz = null;
  if (reqItem.businessId) {
    targetBiz = await prisma.business.findUnique({ where: { id: reqItem.businessId } });
  } else {
    targetBiz = await prisma.business.findFirst({
      where: {
        OR: [{ email: reqItem.email }, { name: reqItem.businessName }]
      }
    });
  }

  const mappedType = categoryTypeMap[reqItem.category] || "OTHERS";

  if (targetBiz) {
    const curSettings = targetBiz.settings || {};
    targetBiz = await prisma.business.update({
      where: { id: targetBiz.id },
      data: {
        status: "ACTIVE",
        settings: {
          ...curSettings,
          tenantRequest: {
            ...(curSettings.tenantRequest || reqItem),
            status: "Approved",
            approvedAt: nowIso,
            approvedBy: adminName
          }
        }
      }
    });

    try {
      await prisma.tenantActivity.create({
        data: {
          businessId: targetBiz.id,
          actorUserId: user.id || null,
          actorName: adminName,
          action: "REQUEST_APPROVED",
          entityType: "TENANT",
          entityId: targetBiz.id,
          summary: `Tenant onboarding request approved and provisioned by ${adminName}.`,
          details: { requestId: reqItem.id, approvedBy: adminName }
        }
      });
    } catch (_) {}
  } else {
    targetBiz = await prisma.business.create({
      data: {
        name: reqItem.businessName,
        email: reqItem.email,
        phone: reqItem.phone,
        type: mappedType,
        status: "ACTIVE",
        settings: {
          address: reqItem.businessAddress,
          category: reqItem.category,
          tenantRequest: {
            ...reqItem,
            status: "Approved",
            approvedAt: nowIso,
            approvedBy: adminName
          }
        },
        branches: {
          create: {
            name: `${reqItem.businessName} Main Branch`,
            type: mappedType,
            status: "ACTIVE"
          }
        }
      }
    });

    try {
      await prisma.tenantActivity.create({
        data: {
          businessId: targetBiz.id,
          actorUserId: user.id || null,
          actorName: adminName,
          action: "TENANT_PROVISIONED",
          entityType: "TENANT",
          entityId: targetBiz.id,
          summary: `New tenant workspace provisioned for ${reqItem.businessName} by ${adminName}.`,
          details: { requestId: reqItem.id, approvedBy: adminName }
        }
      });
    } catch (_) {}
  }

  reqItem.businessId = targetBiz.id;

  return {
    success: true,
    message: `Tenant request for "${reqItem.businessName}" has been successfully approved and workspace provisioned.`,
    request: reqItem
  };
}

async function rejectRequest(id, data = {}, user) {
  const { role, permissions } = checkTenantPermission(user);
  const { isGlobal, platformOwnership } = getAdminTenantScope(user);

  const list = await getAllRequestsMerged();
  const reqItem = list.find((r) => r.id === id || r.businessId === id);
  if (!reqItem) {
    const err = new Error("Tenant request not found.");
    err.statusCode = 404;
    throw err;
  }

  if (!isGlobal && !isRequestAssignedToAdmin(reqItem, user, isGlobal, platformOwnership)) {
    const err = new Error("Access forbidden. You are not authorized to manage this tenant request.");
    err.statusCode = 403;
    throw err;
  }

  if (reqItem.status === "Rejected") {
    const err = new Error("This tenant request has already been rejected.");
    err.statusCode = 400;
    throw err;
  }

  if (reqItem.status === "Approved") {
    const err = new Error("This tenant request has already been approved and cannot be rejected.");
    err.statusCode = 400;
    throw err;
  }

  const canReject =
    role === "SUPER_ADMIN" ||
    isGlobal ||
    permissions.some(
      (p) =>
        typeof p === "string" &&
        (p.toLowerCase().includes("reject") ||
          p.toLowerCase().includes("delete") ||
          p.toLowerCase().includes("manage tenant"))
    );

  const adminName = user.fullName || user.name || user.email || "Admin";
  const reason = data.reason || "Application rejected during administrative verification.";

  if (!canReject) {
    reqItem.recommendation = {
      action: "REJECT",
      recommendedBy: adminName,
      recommendedAt: new Date().toISOString(),
      reason,
      note: "Admin reviewed documents and recommended application rejection to Super Admin."
    };

    if (reqItem.businessId) {
      const biz = await prisma.business.findUnique({ where: { id: reqItem.businessId } });
      if (biz) {
        const curSettings = biz.settings || {};
        await prisma.business.update({
          where: { id: biz.id },
          data: {
            settings: {
              ...curSettings,
              tenantRequest: {
                ...(curSettings.tenantRequest || reqItem),
                recommendation: reqItem.recommendation
              }
            }
          }
        });
        await prisma.tenantActivity.create({
          data: {
            businessId: biz.id,
            actorUserId: user.id || null,
            actorName: adminName,
            action: "REQUEST_RECOMMENDED",
            entityType: "TENANT",
            entityId: biz.id,
            summary: `Admin ${adminName} submitted a rejection recommendation for Super Admin review. Reason: ${reason}.`,
            details: { recommendation: reqItem.recommendation }
          }
        });
      }
    }

    return {
      success: true,
      message: `Tenant request rejection recommendation for "${reqItem.businessName}" submitted for Super Admin review.`,
      request: reqItem
    };
  }

  const nowIso = new Date().toISOString();
  reqItem.status = "Rejected";
  reqItem.rejectedAt = nowIso;
  reqItem.rejectedBy = adminName;
  reqItem.rejectionReason = reason;

  let targetBiz = null;
  if (reqItem.businessId) {
    targetBiz = await prisma.business.findUnique({ where: { id: reqItem.businessId } });
  } else {
    targetBiz = await prisma.business.findFirst({
      where: {
        OR: [{ email: reqItem.email }, { name: reqItem.businessName }]
      }
    });
  }

  if (targetBiz) {
    const curSettings = targetBiz.settings || {};
    await prisma.business.update({
      where: { id: targetBiz.id },
      data: {
        status: "SUSPENDED",
        settings: {
          ...curSettings,
          tenantRequest: {
            ...(curSettings.tenantRequest || reqItem),
            status: "Rejected",
            rejectedAt: nowIso,
            rejectedBy: adminName,
            rejectionReason: reason
          }
        }
      }
    });

    try {
      await prisma.tenantActivity.create({
        data: {
          businessId: targetBiz.id,
          actorUserId: user.id || null,
          actorName: adminName,
          action: "REQUEST_REJECTED",
          entityType: "TENANT",
          entityId: targetBiz.id,
          summary: `Tenant onboarding request rejected by ${adminName}. Reason: ${reason}.`,
          details: { requestId: reqItem.id, rejectedBy: adminName, reason }
        }
      });
    } catch (_) {}
  }

  return {
    success: true,
    message: `Tenant request for "${reqItem.businessName}" has been rejected.`,
    request: reqItem
  };
}

module.exports = {
  getRequests,
  getRequestById,
  approveRequest,
  rejectRequest,
  SEED_REQUESTS
};

