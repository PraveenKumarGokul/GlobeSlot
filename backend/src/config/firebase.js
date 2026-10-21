const { getApps, initializeApp, cert, applicationDefault } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");
const { getFirebaseConfig, firebaseClientConfig } = require("./env");

let authInstance;

function getFirebaseAuth() {
  if (authInstance) {
    return authInstance;
  }

  const existingApps = getApps();
  if (existingApps.length > 0) {
    authInstance = getAuth(existingApps[0]);
    return authInstance;
  }

  const config = getFirebaseConfig();
  let app;
  if (config.useApplicationDefault) {
    app = initializeApp({ credential: applicationDefault(), projectId: config.projectId });
  } else if (config.clientEmail && config.privateKey) {
    app = initializeApp({
      credential: cert({
        projectId: config.projectId,
        clientEmail: config.clientEmail,
        privateKey: config.privateKey,
      }),
    });
  } else {
    app = initializeApp({
      projectId: config.projectId,
    });
  }

  authInstance = getAuth(app);
  return authInstance;
}

module.exports = {
  getFirebaseAuth,
  firebaseClientConfig,
  get auth() {
    return getFirebaseAuth();
  },
};
