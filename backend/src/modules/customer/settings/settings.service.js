const bcrypt = require("bcryptjs");
const prisma = require("../../../lib/prisma");
const firebaseConfig = require("../../../config/firebase");

const DEFAULT_SETTINGS = {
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
  darkMode: false,
};

async function resolveAuthenticatedUser(req) {
  const userId = req.user?.id;
  const firebaseUuid = req.user?.uid;
  const email = (req.user?.email || "").toLowerCase().trim();

  let user = null;

  if (userId) {
    user = await prisma.user.findUnique({
      where: { id: userId },
      include: { customerSettings: true },
    });
  }

  if (!user && firebaseUuid) {
    user = await prisma.user.findFirst({
      where: {
        OR: [
          { firebaseUuid },
          { id: firebaseUuid },
        ],
      },
      include: { customerSettings: true },
    });
  }

  if (!user && email) {
    user = await prisma.user.findUnique({
      where: { email },
      include: { customerSettings: true },
    });
  }

  if (!user) {
    const error = new Error("Authenticated user record could not be found.");
    error.statusCode = 401;
    throw error;
  }

  return user;
}

function formatSettingsResponse(settings) {
  if (!settings) return { ...DEFAULT_SETTINGS };
  return {
    emailNotifications: Boolean(settings.emailNotifications),
    smsAlerts: Boolean(settings.smsAlerts),
    appointmentReminders: Boolean(settings.appointmentReminders),
    promotionalEmails: Boolean(settings.promotionalEmails),
    scheduleUpdates: Boolean(settings.scheduleUpdates),
    autoInvoiceDownload: Boolean(settings.autoInvoiceDownload),
    twoFactorAuth: Boolean(settings.twoFactorAuth),
    preferredLanguage: settings.preferredLanguage || "English",
    notificationWindow: settings.notificationWindow || "Anytime",
    shareHealthNotes: Boolean(settings.shareHealthNotes),
    loyaltySharing: Boolean(settings.loyaltySharing),
    publicReviews: Boolean(settings.publicReviews),
    darkMode: Boolean(settings.darkMode),
  };
}

async function getCustomerSettings(req) {
  const user = await resolveAuthenticatedUser(req);

  let settings = user.customerSettings;
  if (!settings) {
    settings = await prisma.customerSettings.create({
      data: {
        userId: user.id,
        ...DEFAULT_SETTINGS,
      },
    });
  }

  const formatted = formatSettingsResponse(settings);
  return {
    success: true,
    settings: formatted,
    data: { settings: formatted },
  };
}

async function updateCustomerSettings(req, payload) {
  const user = await resolveAuthenticatedUser(req);

  const updatedSettings = await prisma.customerSettings.upsert({
    where: { userId: user.id },
    create: {
      userId: user.id,
      ...DEFAULT_SETTINGS,
      ...payload,
    },
    update: {
      ...payload,
      updatedAt: new Date(),
    },
  });

  const formatted = formatSettingsResponse(updatedSettings);
  return {
    success: true,
    message: "Settings updated successfully.",
    settings: formatted,
    data: { settings: formatted },
  };
}

async function changeCustomerPassword(req, { currentPassword, newPassword }) {
  const user = await resolveAuthenticatedUser(req);

  if (user.password) {
    const passwordValid = await bcrypt.compare(currentPassword, user.password);
    if (!passwordValid) {
      const error = new Error("Current password is incorrect. Please verify and try again.");
      error.statusCode = 401;
      throw error;
    }

    const hashed = await bcrypt.hash(newPassword, 12);
    await prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashed,
        updatedAt: new Date(),
      },
    });
  }

  const firebaseUuid = user.firebaseUuid || req.user?.uid;
  if (firebaseUuid) {
    try {
      const auth = firebaseConfig.auth;
      if (auth && typeof auth.updateUser === "function") {
        await auth.updateUser(firebaseUuid, {
          password: newPassword,
        });
      }
    } catch {
      void 0;
    }
  }

  return {
    success: true,
    message: "Account password updated successfully.",
  };
}

async function deactivateCustomerAccount(req, { reason }) {
  const user = await resolveAuthenticatedUser(req);

  await prisma.user.update({
    where: { id: user.id },
    data: {
      isActive: false,
      updatedAt: new Date(),
    },
  });

  const firebaseUuid = user.firebaseUuid || req.user?.uid;
  if (firebaseUuid) {
    try {
      const auth = firebaseConfig.auth;
      if (auth && typeof auth.updateUser === "function") {
        await auth.updateUser(firebaseUuid, {
          disabled: true,
        });
      }
    } catch {
      void 0;
    }
  }

  return {
    success: true,
    message: "Account deactivated successfully.",
    deactivatedAt: new Date().toISOString(),
    reason,
  };
}

async function deleteCustomerAccount(req) {
  const user = await resolveAuthenticatedUser(req);

  const activeAppointments = await prisma.appointment.count({
    where: {
      customer: { userId: user.id },
      status: { in: ["PENDING", "CONFIRMED"] },
      startTime: { gte: new Date() },
    },
  });

  if (activeAppointments > 0) {
    const error = new Error(`Cannot delete account with ${activeAppointments} upcoming active appointments. Please cancel your active appointments first.`);
    error.statusCode = 400;
    throw error;
  }

  const firebaseUuid = user.firebaseUuid || req.user?.uid;

  await prisma.customerSettings.deleteMany({
    where: { userId: user.id },
  });

  await prisma.customerAddress.deleteMany({
    where: { userId: user.id },
  });

  await prisma.user.delete({
    where: { id: user.id },
  });

  if (firebaseUuid) {
    try {
      const auth = firebaseConfig.auth;
      if (auth && typeof auth.deleteUser === "function") {
        await auth.deleteUser(firebaseUuid);
      }
    } catch {
      void 0;
    }
  }

  return {
    success: true,
    message: "Account permanently deleted.",
  };
}

module.exports = {
  getCustomerSettings,
  updateCustomerSettings,
  changeCustomerPassword,
  deactivateCustomerAccount,
  deleteCustomerAccount,
};

