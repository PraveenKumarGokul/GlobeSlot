function validateDashboardQuery(query) {
  const errors = [];
  const validQuery = {
    date: query?.date ? String(query.date).trim() : null,
    startDate: query?.startDate ? String(query.startDate).trim() : null,
    endDate: query?.endDate ? String(query.endDate).trim() : null,
    offset: Number(query?.offset) || 0,
    weekOffset: Number(query?.weekOffset) || 0,
  };

  if (validQuery.date && !["today", "tomorrow", "yesterday", "this week"].includes(validQuery.date.toLowerCase())) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(validQuery.date)) {
      errors.push("Invalid date format. Expected YYYY-MM-DD or relative keyword (today, tomorrow, yesterday).");
    }
  }

  if (validQuery.startDate && isNaN(Date.parse(validQuery.startDate))) {
    errors.push("Invalid startDate format.");
  }

  if (validQuery.endDate && isNaN(Date.parse(validQuery.endDate))) {
    errors.push("Invalid endDate format.");
  }

  return {
    isValid: errors.length === 0,
    errors,
    data: validQuery,
  };
}

module.exports = {
  validateDashboardQuery,
};

