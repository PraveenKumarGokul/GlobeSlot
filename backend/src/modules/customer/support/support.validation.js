function validateCreateTicket(data) {
  const errors = [];
  const { subject, message, category, priority, attachment } = data || {};

  if (!subject || typeof subject !== "string" || !subject.trim()) {
    errors.push("Ticket subject is required.");
  } else if (subject.trim().length < 3 || subject.trim().length > 255) {
    errors.push("Ticket subject must be between 3 and 255 characters.");
  }

  if (!message || typeof message !== "string" || !message.trim()) {
    errors.push("Detailed issue description is required.");
  } else if (message.trim().length < 5) {
    errors.push("Detailed issue description must be at least 5 characters.");
  }

  const allowedCategories = [
    "General",
    "Billing",
    "Bookings",
    "Account",
    "Technical",
    "Onboarding",
    "Security",
    "Feature Request",
    "Appointments",
    "Payments & Refunds",
    "Account Management",
    "Service Providers",
    "Booking Issues"
  ];

  if (category && typeof category === "string") {
    const matchedCategory = allowedCategories.some(
      (c) => c.toLowerCase() === category.trim().toLowerCase()
    );
    if (!matchedCategory) {
      errors.push("Invalid ticket category selected.");
    }
  }

  const allowedPriorities = ["Low", "Normal", "Medium", "High", "Urgent"];
  if (priority && typeof priority === "string") {
    const matchedPriority = allowedPriorities.some(
      (p) => p.toLowerCase() === priority.trim().toLowerCase()
    );
    if (!matchedPriority) {
      errors.push("Invalid ticket priority selected.");
    }
  }

  if (attachment && typeof attachment === "string") {
    const trimmed = attachment.trim();
    if (trimmed.length > 255) {
      errors.push("Attachment file name must not exceed 255 characters.");
    }
    const allowedExtensions = [".jpg", ".jpeg", ".png", ".pdf", ".txt", ".doc", ".docx"];
    const ext = trimmed.slice(trimmed.lastIndexOf(".")).toLowerCase();
    if (trimmed.includes(".") && !allowedExtensions.includes(ext)) {
      errors.push("Unsupported attachment format. Allowed formats: JPG, PNG, PDF, TXT, DOC.");
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

function validateReplyTicket(data) {
  const errors = [];
  const text = data?.text || data?.message;

  if (!text || typeof text !== "string" || !text.trim()) {
    errors.push("Reply message text cannot be empty.");
  } else if (text.trim().length < 1) {
    errors.push("Reply message must have at least 1 character.");
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

function validateTicketStatus(data) {
  const errors = [];
  const { status } = data || {};

  const allowedStatuses = ["Open", "In Progress", "Resolved", "Closed"];
  if (!status || typeof status !== "string") {
    errors.push("Ticket status is required.");
  } else {
    const matched = allowedStatuses.some(
      (s) => s.toLowerCase() === status.trim().toLowerCase()
    );
    if (!matched) {
      errors.push("Invalid status. Allowed values: Open, In Progress, Resolved, Closed.");
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

module.exports = {
  validateCreateTicket,
  validateReplyTicket,
  validateTicketStatus,
};

