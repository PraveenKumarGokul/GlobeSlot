const addressesService = require("./addresses.service");
const {
  validateAddressPayload,
  validateAddressId,
} = require("./addresses.validation");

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
    const id = validateAddressId(req.params);
    const result = await addressesService.getAddressById(req.user, id);
    return res.json(result);
  } catch (error) {
    return next(error);
  }
}

async function createAddress(req, res, next) {
  try {
    const validated = validateAddressPayload(req.body);
    const result = await addressesService.createAddress(req.user, validated);
    return res.status(201).json(result);
  } catch (error) {
    return next(error);
  }
}

async function updateAddress(req, res, next) {
  try {
    const id = validateAddressId(req.params);
    const validated = validateAddressPayload(req.body);
    const result = await addressesService.updateAddress(req.user, id, validated);
    return res.json(result);
  } catch (error) {
    return next(error);
  }
}

async function setDefaultAddress(req, res, next) {
  try {
    const id = validateAddressId(req.params);
    const result = await addressesService.setDefaultAddress(req.user, id);
    return res.json(result);
  } catch (error) {
    return next(error);
  }
}

async function deleteAddress(req, res, next) {
  try {
    const id = validateAddressId(req.params);
    const result = await addressesService.deleteAddress(req.user, id);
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
  deleteAddress,
};
