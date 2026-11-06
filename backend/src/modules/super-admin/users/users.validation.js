function validateCreateUser(data = {}) {
  const errors = [];
  if (!data.name || typeof data.name !== "string" || !data.name.trim()) {
    errors.push("Full name is required.");
  }
  if (!data.email || typeof data.email !== "string" || !data.email.trim()) {
    errors.push("Email address is required.");
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
    errors.push("A valid email address is required.");
  }
  if (data.password && (typeof data.password !== "string" || data.password.trim().length < 8)) {
    errors.push("Password must be at least 8 characters long.");
  }
  if (data.role) {
    const allowedRoles = [
      "Super Admin",
      "Admin",
      "Tenant Admin",
      "Staff",
      "Customer",
      "Customer Account",
      "SUPER_ADMIN",
      "ADMIN",
      "BUSINESS",
      "STAFF",
      "CUSTOMER",
    ];
    if (!allowedRoles.includes(data.role)) {
      errors.push("Invalid platform role provided.");
    }
  }
  if (data.permissions && !Array.isArray(data.permissions)) {
    errors.push("Permissions must be an array of permission strings.");
  }
  return {
    isValid: errors.length === 0,
    errors,
  };
}

function validateUpdateUser(data = {}) {
  const errors = [];
  if (data.name !== undefined && (typeof data.name !== "string" || !data.name.trim())) {
    errors.push("Full name cannot be empty.");
  }
  if (data.email !== undefined) {
    if (typeof data.email !== "string" || !data.email.trim()) {
      errors.push("Email address cannot be empty.");
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
      errors.push("A valid email address is required.");
    }
  }
  if (data.status !== undefined) {
    const allowedStatuses = [
      "Active",
      "Away",
      "Do Not Disturb",
      "Leave",
      "Suspended",
      "Inactive",
      "ACTIVE",
      "SUSPENDED",
      "INACTIVE",
    ];
    if (!allowedStatuses.includes(data.status)) {
      errors.push("Invalid account status provided.");
    }
  }
  if (data.permissions !== undefined && !Array.isArray(data.permissions)) {
    errors.push("Permissions must be an array of permission strings.");
  }
  return {
    isValid: errors.length === 0,
    errors,
  };
}

function validateUpdateRole(data = {}) {
  const errors = [];
  if (!data.role || typeof data.role !== "string" || !data.role.trim()) {
    errors.push("Role is required.");
  } else {
    const allowedRoles = [
      "Super Admin",
      "Admin",
      "Tenant Admin",
      "Staff",
      "Customer",
      "Customer Account",
      "SUPER_ADMIN",
      "ADMIN",
      "BUSINESS",
      "STAFF",
      "CUSTOMER",
    ];
    if (!allowedRoles.includes(data.role.trim())) {
      errors.push("Invalid role specified.");
    }
  }
  return {
    isValid: errors.length === 0,
    errors,
  };
}

function validateUpdateStatus(data = {}) {
  const errors = [];
  if (data.status === undefined && data.isActive === undefined) {
    errors.push("Either status or isActive must be provided.");
  }
  return {
    isValid: errors.length === 0,
    errors,
  };
}

module.exports = {
  validateCreateUser,
  validateUpdateUser,
  validateUpdateRole,
  validateUpdateStatus,
};

