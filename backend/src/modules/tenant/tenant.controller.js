const prisma = require("../../lib/prisma");

function getWorkspace(req, res) {
  const { business } = req.tenant;
  res.json({
    business: {
      id: business.id,
      name: business.name,
      type: business.type,
      status: business.status,
      email: business.email,
      phone: business.phone,
      timezone: business.timezone,
      createdAt: business.createdAt,
    },
  });
}

async function getAppointments(req, res) {
  const appointments = await prisma.appointment.findMany({
    where: { businessId: req.tenant.business.id },
    include: {
      customer: true,
      service: true,
      staff: { select: { id: true, fullName: true, email: true } },
      staffProfile: true,
    },
    orderBy: { startTime: "asc" },
  });

  res.json({
    appointments: appointments.map((appointment) => ({
      id: appointment.id,
      startTime: appointment.startTime,
      endTime: appointment.endTime,
      status: appointment.status,
      price: appointment.price,
      customerId: appointment.customerId,
      customerName: appointment.customer?.fullName || "Customer",
      customerEmail: appointment.customer?.email || "",
      serviceId: appointment.serviceId,
      serviceName: appointment.service?.name || "Service",
      service: appointment.service,
      staffId: appointment.staffId,
      staffName:
        appointment.staffProfile?.displayName ||
        appointment.staff?.fullName ||
        "Staff",
      staffEmail: appointment.staff?.email || "",
      staffProfileId: appointment.staffProfileId,
    })),
  });
}

async function getServices(req, res) {
  const services = await prisma.service.findMany({
    where: { businessId: req.tenant.business.id },
    orderBy: { name: "asc" },
  });
  res.json({ services });
}

async function getStaff(req, res) {
  const staff = await prisma.staffProfile.findMany({
    where: { businessId: req.tenant.business.id },
    include: {
      user: { select: { id: true, fullName: true, email: true, isActive: true } },
      staffServices: { include: { service: true } },
    },
    orderBy: { displayName: "asc" },
  });

  res.json({
    staff: staff.map((profile) => ({
      id: profile.id,
      userId: profile.userId,
      displayName: profile.displayName || profile.user?.fullName,
      name: profile.displayName || profile.user?.fullName,
      email: profile.user?.email || "",
      designation: profile.designation || "Staff",
      role: profile.designation || "Staff",
      isActive: profile.isActive && profile.user?.isActive !== false,
      services: profile.staffServices.map((assignment) => assignment.service),
    })),
  });
}

async function getBranches(req, res) {
  const branches = await prisma.branch.findMany({
    where: { businessId: req.tenant.business.id },
    orderBy: { name: "asc" },
  });
  res.json({ branches });
}

async function getBilling(req, res) {
  const businessId = req.tenant.business.id;
  const subscription = await prisma.subscription.findFirst({
    where: { businessId },
    include: {
      plan: true,
      payments: { orderBy: { paidAt: "desc" } },
    },
    orderBy: { currentPeriodEnd: "desc" },
  });

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  const [teamMembers, branches, monthlyBookings] = await Promise.all([
    prisma.staffProfile.count({ where: { businessId, isActive: true } }),
    prisma.branch.count({ where: { businessId, status: "ACTIVE" } }),
    prisma.appointment.count({
      where: {
        businessId,
        startTime: { gte: monthStart, lt: nextMonth },
      },
    }),
  ]);

  res.json({
    subscription: subscription
      ? {
          id: subscription.id,
          planId: subscription.planId,
          status: subscription.status,
          currentPeriodStart: subscription.currentPeriodStart,
          currentPeriodEnd: subscription.currentPeriodEnd,
          cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
          plan: subscription.plan,
          payments: subscription.payments,
        }
      : null,
    usage: {
      teamMembers: {
        current: teamMembers,
        limit: subscription?.plan.staffLimit ?? null,
      },
      branches: {
        current: branches,
        limit: subscription?.plan.branchLimit ?? null,
      },
      monthlyBookings: {
        current: monthlyBookings,
        limit: subscription?.plan.monthlyBookingLimit ?? null,
      },
    },
  });
}

async function getPaymentHistory(req, res) {
  const payments = await prisma.subscriptionPayment.findMany({
    where: {
      subscription: { businessId: req.tenant.business.id },
    },
    include: { subscription: { include: { plan: true } } },
    orderBy: { paidAt: "desc" },
  });

  res.json({
    payments: payments.map((payment) => ({
      id: payment.id,
      reference: payment.providerPaymentId,
      amountPaise: payment.amountPaise,
      currency: payment.currency,
      status: payment.status,
      paidAt: payment.paidAt,
      planName: payment.subscription.plan.name,
    })),
  });
}

module.exports = {
  getWorkspace,
  getAppointments,
  getServices,
  getStaff,
  getBranches,
  getBilling,
  getPaymentHistory,
};
