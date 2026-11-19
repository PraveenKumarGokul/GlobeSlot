const path = require("node:path");
const dotenv = require("dotenv");

dotenv.config({ path: path.resolve(__dirname, "../../.env") });
dotenv.config({ path: path.resolve(__dirname, "../../../.env") });

const databaseUrl = process.env.DATABASE_URL || "postgresql://postgres:postgres@localhost:5432/shnoor_intern";
const port = Number.parseInt(process.env.PORT || "3000", 10);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be a valid TCP port between 1 and 65535.");
}

const firebaseClientConfig = {
  apiKey: process.env.FIREBASE_API_KEY || "AIzaSyCvinLMqw4HE_edjFg2zmETGzi97H43kIc",
  authDomain: process.env.FIREBASE_AUTH_DOMAIN || "shnoor-intern.firebaseapp.com",
  projectId: process.env.FIREBASE_PROJECT_ID || "shnoor-intern",
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET || "shnoor-intern.firebasestorage.app",
  messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID || "848586424833",
  appId: process.env.FIREBASE_APP_ID || "1:848586424833:web:178fa9c8593531a83ff600",
};

function getFirebaseConfig() {
  const firebaseServiceAccountKey = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
  const googleApplicationCredentials = process.env.GOOGLE_APPLICATION_CREDENTIALS;
  const firebaseProjectId = process.env.FIREBASE_PROJECT_ID || firebaseClientConfig.projectId;
  const firebaseClientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const firebasePrivateKey = process.env.FIREBASE_PRIVATE_KEY
    ? process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n")
    : undefined;

  if (firebaseServiceAccountKey) {
    try {
      const parsed = JSON.parse(firebaseServiceAccountKey);
      return {
        projectId: parsed.project_id || firebaseProjectId,
        clientEmail: parsed.client_email,
        privateKey: parsed.private_key ? parsed.private_key.replace(/\\n/g, "\n") : undefined,
      };
    } catch {
      throw new Error("FIREBASE_SERVICE_ACCOUNT_KEY must be a valid JSON string.");
    }
  }

  if (googleApplicationCredentials) {
    return { useApplicationDefault: true, projectId: firebaseProjectId };
  }

  if (!firebaseProjectId) {
    throw new Error("FIREBASE_PROJECT_ID must be set in the project-root .env file.");
  }

  return {
    projectId: firebaseProjectId,
    clientEmail: firebaseClientEmail,
    privateKey: firebasePrivateKey,
  };
}

const storageConfig = {
  endpoint: process.env.AWS_ENDPOINT_URL_S3,
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION || "ap-southeast-1",
  bucket: process.env.NEON_STORAGE_BUCKET || process.env.AWS_S3_BUCKET || "stored-images",
};

function getStorageConfig() {
  const { endpoint, accessKeyId, secretAccessKey, region, bucket } = storageConfig;

  if (!endpoint || !accessKeyId || !secretAccessKey || !region) {
    const error = new Error(
      "S3-compatible Object Storage is not configured. Set AWS_ENDPOINT_URL_S3, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, and AWS_REGION.",
    );
    error.statusCode = 503;
    throw error;
  }

  return { endpoint, accessKeyId, secretAccessKey, region, bucket };
}

module.exports = {
  databaseUrl,
  port,
  getFirebaseConfig,
  firebaseClientConfig,
  storageConfig,
  getStorageConfig,
};