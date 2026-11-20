import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

const DEFAULT_BACKEND_URL = "http://127.0.0.1:3000";
const rootDir = path.dirname(fileURLToPath(import.meta.url));

const splitCsv = (value) =>
  value
    ? value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean)
    : [];

const resolveBackendUrl = (value) => {
  const trimmed = value?.trim();
  return trimmed ? trimmed : DEFAULT_BACKEND_URL;
};

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const allowedHosts = splitCsv(env.VITE_ALLOWED_HOSTS);

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        "@": path.resolve(rootDir, "src"),
      },
    },
    server: {
      ...(allowedHosts.length > 0 ? { allowedHosts } : {}),
      proxy: {
        "/api": {
          target: resolveBackendUrl(env.VITE_BACKEND_URL),
          changeOrigin: true,
        },
      },
    },
    optimizeDeps: {
      include: ["firebase/app", "firebase/auth"],
    },
    build: {
      chunkSizeWarningLimit: 10000,
    },
  };
});
