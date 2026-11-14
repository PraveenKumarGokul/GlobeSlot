function formatTenantAssociation(user) {
  const role = String(user?.role || "").toUpperCase();

  if (role === "SUPER_ADMIN" || role === "ADMIN") {
    const ownership = String(user.adminProfile?.platformOwnership || "").trim();
    if (!ownership || /^(GLOBAL|ALL)$/i.test(ownership)) {
      return "Global Platform Operations";
    }
    return ownership;
  }

  const businessNames = [
    user.businessMember?.business?.name,
    ...(user.staffProfiles || []).map((profile) => profile.business?.name),
    ...(user.customers || []).map((customer) => customer.business?.name),
  ].filter(Boolean);
  const uniqueBusinessNames = [...new Set(businessNames)];

  if (uniqueBusinessNames.length) {
    return uniqueBusinessNames.join(", ");
  }
  if (role === "CUSTOMER") {
    return "Customer Portal";
  }

  return "Not assigned";
}

module.exports = { formatTenantAssociation };
