const addressesService = require("./addresses.service");
const { validateAddressPayload, validateAddressIdParam } = require("./addresses.validation");

async function getAddresses(req, res, next) {
  try {
    const result = await addressesService.getAddresses(req.user);
    return res.json(result);
  } catch (error) {
    return next(error);
  }
}

async function getAddressById(req, res, next) {
  try {
    const addressId = validateAddressIdParam(req.params);
    const result = await addressesService.getAddressById(req.user, addressId);
    return res.json(result);
  } catch (error) {
    return next(error);
  }
}

async function createAddress(req, res, next) {
  try {
    const payload = validateAddressPayload(req.body, false);
    const result = await addressesService.createAddress(req.user, payload);
    return res.status(201).json(result);
  } catch (error) {
    return next(error);
  }
}

async function updateAddress(req, res, next) {
  try {
    const addressId = validateAddressIdParam(req.params);
    const payload = validateAddressPayload(req.body, true);
    const result = await addressesService.updateAddress(req.user, addressId, payload);
    return res.json(result);
  } catch (error) {
    return next(error);
  }
}

async function setDefaultAddress(req, res, next) {
  try {
    const addressId = validateAddressIdParam(req.params);
    const result = await addressesService.setDefaultAddress(req.user, addressId);
    return res.json(result);
  } catch (error) {
    return next(error);
  }
}

async function deleteAddress(req, res, next) {
  try {
    const addressId = validateAddressIdParam(req.params);
    const result = await addressesService.deleteAddress(req.user, addressId);
    return res.json(result);
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getAddresses,
  getAddressById,
  createAddress,
  updateAddress,
  setDefaultAddress,
  deleteAddress
};
