const path = require("node:path");
const dotenv = require("dotenv");

dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const databaseUrl = process.env.DATABASE_URL;
const port = Number.parseInt(process.env.PORT || "3000", 10);

if (!databaseUrl) {
  throw new Error("DATABASE_URL must be set in the project-root .env file.");
}

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be a valid TCP port between 1 and 65535.");
}

module.exports = { databaseUrl, port };