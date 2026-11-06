function validateCreateAdmin(data = {}) {
  const errors = [];
  if (!data.name || typeof data.name !== "string" || !data.name.trim()) {
    errors.push("Administrator full name is required.");
  }
  if (!data.email || typeof data.email !== "string" || !data.email.trim()) {
    errors.push("Email address is required.");
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
    errors.push("A valid email address is required.");
  }
  if (data.status) {
    const allowedStatuses = ["Active", "Inactive", "Suspended", "ACTIVE", "INACTIVE", "SUSPENDED"];
    if (!allowedStatuses.includes(data.status)) {
      errors.push("Invalid account status provided.");
    }
  }
  if (data.assignedTenants && !Array.isArray(data.assignedTenants)) {
    errors.push("Assigned tenants must be an array of tenant names.");
  }
  if (data.permissions && !Array.isArray(data.permissions)) {
    errors.push("Permissions must be an array of module permission names.");
  }
  return {
    isValid: errors.length === 0,
    errors,
  };
}

function validateUpdateAdmin(data = {}) {
  const errors = [];
  if (data.name !== undefined && (typeof data.name !== "string" || !data.name.trim())) {
    errors.push("Administrator full name cannot be empty.");
  }
  if (data.email !== undefined) {
    if (typeof data.email !== "string" || !data.email.trim()) {
      errors.push("Email address cannot be empty.");
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
      errors.push("A valid email address is required.");
    }
  }
  if (data.status !== undefined) {
    const allowedStatuses = ["Active", "Inactive", "Suspended", "ACTIVE", "INACTIVE", "SUSPENDED"];
    if (!allowedStatuses.includes(data.status)) {
      errors.push("Invalid account status provided.");
    }
  }
  if (data.assignedTenants !== undefined && !Array.isArray(data.assignedTenants)) {
    errors.push("Assigned tenants must be an array of tenant names.");
  }
  if (data.permissions !== undefined && !Array.isArray(data.permissions)) {
    errors.push("Permissions must be an array of module permission names.");
  }
  return {
    isValid: errors.length === 0,
    errors,
  };
}

module.exports = {
  validateCreateAdmin,
  validateUpdateAdmin,
};

