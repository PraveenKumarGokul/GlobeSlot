function validateCreateTenant(data = {}) {
  const errors = [];
  if (!data.name || typeof data.name !== "string" || !data.name.trim()) {
    errors.push("Business name is required.");
  }
  if (data.email !== undefined && data.email !== null && data.email !== "" && typeof data.email !== "string") {
    errors.push("Email address must be a valid email.");
  } else if (typeof data.email === "string" && data.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
    errors.push("A valid email address is required.");
  }
  return {
    isValid: errors.length === 0,
    errors,
  };
}

function validateUpdateTenant(data = {}) {
  const errors = [];
  if (data.name !== undefined && (typeof data.name !== "string" || !data.name.trim())) {
    errors.push("Business name cannot be empty.");
  }
  if (data.email !== undefined && data.email !== null && data.email !== "") {
    if (typeof data.email !== "string" || !data.email.trim()) {
      errors.push("Email cannot be empty.");
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
      errors.push("A valid email address is required.");
    }
  }
  if (data.status !== undefined) {
    const allowed = ["Active", "Pending", "Suspended", "Inactive", "ACTIVE", "ONBOARDING", "SUSPENDED"];
    if (!allowed.includes(data.status)) {
      errors.push("Invalid status value provided.");
    }
  }
  return {
    isValid: errors.length === 0,
    errors,
  };
}

module.exports = {
  validateCreateTenant,
  validateUpdateTenant,
};

