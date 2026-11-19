const { defaultStorageAdapter } = require("./storage-adapter");
const { getStorageConfig } = require("../config/env");

async function putObject(key, buffer, mimeType) {
  return defaultStorageAdapter.upload(key, buffer, mimeType);
}

async function getObject(key) {
  const result = await defaultStorageAdapter.fetch(key);
  return result.buffer;
}

async function getSignedObjectUrl(key, expiresIn = 3600) {
  return defaultStorageAdapter.getSignedUrl(key, expiresIn);
}

async function deleteObject(key) {
  return defaultStorageAdapter.delete(key);
}

function getPublicObjectUrl(key) {
  return defaultStorageAdapter.getPublicUrl(key);
}

module.exports = {
  getStorageConfig,
  putObject,
  getObject,
  getSignedObjectUrl,
  getPublicObjectUrl,
  deleteObject,
};
