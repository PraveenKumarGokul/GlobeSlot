const browseServicesService = require("../browse-services/browse-services.service");

const customerSavedProvidersVault = new Map();

function getSavedProviderIds(userId) {
  const key = String(userId || "").trim();
  if (!key) return [];
  return customerSavedProvidersVault.get(key) || [];
}

async function getSavedProviders(userId) {
  const ids = getSavedProviderIds(userId);
  if (ids.length === 0) {
    return {
      savedProviderIds: [],
      providers: [],
      data: [],
    };
  }

  const providers = [];
  for (const rawId of ids) {
    const cleanId = String(rawId).replace(/^br-/, "");
    try {
      const res = await browseServicesService.getBrowseBranchById(cleanId);
      if (res?.branch) {
        providers.push(res.branch);
      }
    } catch {
      continue;
    }
  }

  return {
    savedProviderIds: ids,
    providers,
    data: providers,
    total: providers.length,
  };
}

function addSavedProvider(userId, providerId) {
  const key = String(userId || "").trim();
  const targetId = String(providerId || "").trim();
  if (!key || !targetId) return [];

  const current = customerSavedProvidersVault.get(key) || [];
  if (!current.includes(targetId)) {
    const updated = [...current, targetId];
    customerSavedProvidersVault.set(key, updated);
    return updated;
  }
  return current;
}

function removeSavedProvider(userId, providerId) {
  const key = String(userId || "").trim();
  const targetId = String(providerId || "").trim();
  if (!key || !targetId) return [];

  const current = customerSavedProvidersVault.get(key) || [];
  const updated = current.filter((id) => id !== targetId && id !== `br-${targetId}`);
  customerSavedProvidersVault.set(key, updated);
  return updated;
}

function syncSavedProviders(userId, providerIds = []) {
  const key = String(userId || "").trim();
  if (!key) return [];

  const cleanIds = Array.isArray(providerIds) ? Array.from(new Set(providerIds.map(String).map((s) => s.trim()).filter(Boolean))) : [];
  customerSavedProvidersVault.set(key, cleanIds);
  return cleanIds;
}

module.exports = {
  getSavedProviderIds,
  getSavedProviders,
  addSavedProvider,
  removeSavedProvider,
  syncSavedProviders,
};
