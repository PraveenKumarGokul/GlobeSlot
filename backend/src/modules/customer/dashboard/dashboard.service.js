const prisma = require("../../../lib/prisma");

function formatTimeOnly(date) {
  if (!date) return "";
  const d = new Date(date);
  let hours = d.getUTCHours();
  const minutes = d.getUTCMinutes();
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12;
  hours = hours ? hours : 12;
  const strMin = minutes < 10 ? "0" + minutes : minutes;
  return `${hours}:${strMin} ${ampm}`;
}

function formatSlotRange(startTime, endTime) {
  const startStr = formatTimeOnly(startTime);
  const endStr = formatTimeOnly(endTime);
  return `${startStr} - ${endStr}`;
}

function normalizeStatus(status) {
  const s = String(status || "").toUpperCase();
  if (s === "CONFIRMED") return "Upcoming";
  if (s === "PENDING") return "Pending";
  if (s === "COMPLETED") return "Completed";
  if (s === "CANCELLED") return "Cancelled";
  if (s === "NO_SHOW") return "Cancelled";
  return status || "Upcoming";
}

async function resolveCustomerContext(req) {
  const userId = req.user?.id;
  const userEmail = req.user?.email ? req.user.email.toLowerCase() : "";

  let customerRecords = [];
  try {
    customerRecords = await prisma.customer.findMany({
      where: {
        OR: [
          ...(userId ? [{ userId }] : []),
          ...(userEmail ? [{ email: userEmail }] : []),
        ],
      },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
            createdAt: true,
          },
        },
      },
    });
  } catch {
    customerRecords = [];
  }

  let dbUser = null;
  if (!customerRecords.length && userId) {
    try {
      dbUser = await prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          fullName: true,
          email: true,
          createdAt: true,
        },
      });
    } catch {
      dbUser = null;
    }
  }

  return {
    customerRecords,
    customerIds: customerRecords.map((c) => c.id),
    user: customerRecords[0]?.user || dbUser || {
      id: userId || "",
      fullName: req.user?.fullName || req.user?.name || "Customer",
      email: userEmail,
      createdAt: new Date(),
    },
  };
}

async function getDashboardOverview(req, query = {}) {
  const { customerIds, user } = await resolveCustomerContext(req);

  let rawAppointments = [];
  if (customerIds.length > 0) {
    try {
      rawAppointments = await prisma.appointment.findMany({
        where: { customerId: { in: customerIds } },
        include: {
          service: true,
          business: {
            include: {
              branches: true,
            },
          },
          staffProfile: {
            include: {
              user: true,
            },
          },
          payments: {
            orderBy: { paidAt: "desc" },
          },
          notificationLogs: {
            orderBy: { scheduledAt: "desc" },
          },
          statusHistory: {
            orderBy: { createdAt: "desc" },
          },
        },
        orderBy: { startTime: "asc" },
      });
    } catch {
      rawAppointments = [];
    }
  }

  const now = new Date();

  const appointments = rawAppointments.map((appt) => {
    const sName = appt.service?.name || "Service Consultation";
    const bName = appt.business?.name || "GlobeSlot Healthcare Wing";
    const stName = appt.staffProfile?.displayName || appt.staffProfile?.user?.fullName || "Assigned Specialist";
    const branch = appt.business?.branches?.[0];
    const loc = branch?.address?.street
      ? `${branch.address.street}, ${branch.address.city || ""}`
      : (appt.business?.name || "Main Clinic Wing");

    const statusNorm = normalizeStatus(appt.status);
    const start = new Date(appt.startTime);
    const end = new Date(appt.endTime);

    const priceNum = appt.price || (appt.service?.pricePaise ? Math.round(appt.service.pricePaise / 100) : 50);

    const successfulPayment = appt.payments?.find(
      (p) => p.status === "SUCCESS" || String(p.status).toUpperCase() === "PAID"
    );

    const paymentStatus = successfulPayment
      ? "Paid Online"
      : appt.payments?.length
      ? "Awaiting Confirmation"
      : "Awaiting Payment on Arrival";

    return {
      id: appt.id,
      serviceId: appt.serviceId,
      serviceName: sName,
      service: sName,
      businessId: appt.businessId,
      businessName: bName,
      category: appt.business?.category || "Healthcare",
      provider: stName,
      staffName: stName,
      specialist: stName,
      locationName: loc,
      location: loc,
      startTime: appt.startTime,
      endTime: appt.endTime,
      scheduledAt: appt.startTime,
      date: start.toISOString().split("T")[0],
      dateFormatted: start.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" }),
      time: formatSlotRange(start, end),
      duration: `${appt.service?.durationMinutes || 30} mins`,
      durationMinutes: appt.service?.durationMinutes || 30,
      status: statusNorm,
      rawStatus: String(appt.status).toLowerCase(),
      price: `₹${priceNum}`,
      priceFormatted: `₹${priceNum}`,
      priceNumber: priceNum,
      paymentStatus,
      payments: (appt.payments || []).map((p) => {
        const amt = Math.round(p.amountPaise / 100);
        const pDate = p.paidAt || appt.createdAt ? new Date(p.paidAt || appt.createdAt) : new Date();
        return {
          id: p.id,
          appointmentId: appt.id,
          serviceName: sName,
          businessName: bName,
          category: appt.business?.category || "Healthcare",
          amount: amt,
          amountPaise: p.amountPaise,
          amountFormatted: `₹${amt.toLocaleString("en-IN")}`,
          currency: "INR",
          status: (p.status === "PAID" || p.status === "SUCCESS") ? "Successful" : p.status === "REFUNDED" ? "Refunded" : p.status === "FAILED" ? "Failed" : "Pending",
          rawStatus: String(p.status).toLowerCase(),
          paymentMethod: p.paymentMethod ? String(p.paymentMethod).replace(/_/g, " ") : "UPI",
          paidAt: p.paidAt || appt.createdAt,
          paymentDate: pDate.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
          referenceId: p.providerPaymentId || `TXN-${String(p.id).replace(/-/g, "").slice(0, 8).toUpperCase()}`,
        };
      }),
      createdAt: appt.createdAt,
    };
  });

  const upcomingAppointments = appointments
    .filter((a) => {
      const s = new Date(a.startTime);
      return s >= now && a.status !== "Cancelled" && a.status !== "Completed";
    })
    .sort((a, b) => new Date(a.startTime) - new Date(b.startTime));

  const completedAppointments = appointments.filter((a) => a.status === "Completed");
  const cancelledAppointments = appointments.filter((a) => a.status === "Cancelled");
  const pendingAppointments = appointments.filter((a) => a.status === "Pending");

  const allPayments = appointments.flatMap((a) =>
    (a.payments || []).map((p) => ({
      ...p,
      serviceName: a.service,
      businessName: a.businessName,
      appointmentId: a.id,
    }))
  );

  const settledPayments = allPayments.filter(
    (p) => String(p.status).toUpperCase() === "SUCCESS" || String(p.status).toUpperCase() === "PAID" || String(p.status).toLowerCase() === "successful" || String(p.rawStatus).toLowerCase() === "paid"
  );

  const totalSpentPaise = settledPayments.reduce((acc, p) => acc + (p.amountPaise || p.amount * 100 || 0), 0);
  const totalSpent = Math.round(totalSpentPaise / 100);

  const nextAppt = upcomingAppointments[0] || null;

  const reminders = [];
  if (nextAppt) {
    const nextDate = new Date(nextAppt.startTime);
    reminders.push({
      id: `rem-next-${nextAppt.id}`,
      title: "Upcoming Appointment Reminder",
      detail: `Your visit for ${nextAppt.service} with ${nextAppt.specialist} is scheduled on ${nextDate.toLocaleDateString("en-US", { month: "short", day: "numeric" })} at ${nextAppt.time}.`,
      badge: "Priority",
      date: nextAppt.date,
      appointmentId: nextAppt.id,
    });
  }

  const notificationLogs = rawAppointments.flatMap((a) => a.notificationLogs || []);
  notificationLogs.slice(0, 3).forEach((n) => {
    reminders.push({
      id: n.id,
      title: n.templateType ? `${n.templateType.replace(/_/g, " ")} Notice` : "Appointment Notification",
      detail: `Notice regarding appointment dispatch to ${n.recipientEmail}.`,
      badge: "Recent",
      date: n.scheduledAt ? new Date(n.scheduledAt).toISOString().split("T")[0] : null,
      appointmentId: n.appointmentId,
    });
  });

  if (reminders.length === 0) {
    reminders.push({
      id: "rem-tip",
      title: "Schedule Health Check",
      detail: "Keep your personal schedule up to date by browsing available healthcare and professional services.",
      badge: "Tip",
    });
  }

  const stats = {
    totalBookings: appointments.length,
    upcomingCount: upcomingAppointments.length,
    completedCount: completedAppointments.length,
    cancelledCount: cancelledAppointments.length,
    pendingCount: pendingAppointments.length,
    totalSpent,
    totalSpentPaise,
    totalTransactions: allPayments.length,
    unreadNotifications: notificationLogs.filter((n) => n.status === "PENDING").length,
    nextAppointment: nextAppt,
  };

  const paymentSummary = {
    totalInvoiced: totalSpent,
    totalInvoicedFormatted: `₹${totalSpent.toLocaleString("en-IN")}`,
    transactionCount: allPayments.length,
    settledCount: settledPayments.length,
    recentTransactions: allPayments.slice(0, 5),
  };

  return {
    success: true,
    stats,
    appointments,
    upcomingAppointments: upcomingAppointments.slice(0, query.limit || 5),
    recentAppointments: [...appointments].reverse().slice(0, query.limit || 5),
    payments: allPayments,
    paymentSummary,
    reminders,
    customer: {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      createdAt: user.createdAt,
    },
  };
}

async function getDashboardStats(req, query = {}) {
  const overview = await getDashboardOverview(req, query);
  return {
    success: true,
    stats: overview.stats,
    paymentSummary: overview.paymentSummary,
  };
}

async function getUpcomingAppointments(req, query = {}) {
  const overview = await getDashboardOverview(req, query);
  return {
    success: true,
    upcomingAppointments: overview.upcomingAppointments,
    count: overview.upcomingAppointments.length,
  };
}

async function getPaymentSummary(req, query = {}) {
  const overview = await getDashboardOverview(req, query);
  return {
    success: true,
    paymentSummary: overview.paymentSummary,
    payments: overview.payments,
  };
}

module.exports = {
  getDashboardOverview,
  getDashboardStats,
  getUpcomingAppointments,
  getPaymentSummary,
};

