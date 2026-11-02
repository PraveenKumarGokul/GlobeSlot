import path from "node:path";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

const projectRoot = path.dirname(fileURLToPath(import.meta.url));
const tenantShellPaths = new Set([
  "/",
  "/login",
  "/signup",
  "/forgot-password",
  "/reset-password",
  "/dashboard",
]);

function tenantShellDevRoutes() {
  return {
    name: "tenant-shell-dev-routes",
    configureServer(server) {
      server.middlewares.use((request, _response, next) => {
        const originalUrl = request.url || "/";
        const queryIndex = originalUrl.indexOf("?");
        const pathname = queryIndex < 0 ? originalUrl : originalUrl.slice(0, queryIndex);
        const isTenantRoute = pathname === "/tenant-admin" || pathname.startsWith("/tenant-admin/");

        if (isTenantRoute || tenantShellPaths.has(pathname)) {
          const query = queryIndex < 0 ? "" : originalUrl.slice(queryIndex);
          request.url = `/tenant-admin.html${query}`;
        }

        next();
      });
    },
  };
}

export default defineConfig({
  cacheDir: path.resolve(projectRoot, "node_modules", ".vite-tenant"),
  plugins: [react(), tailwindcss(), tenantShellDevRoutes()],
  server: {
    host: "localhost",
    port: 5176,
    strictPort: true,
    proxy: {
      "/api": {
        target: "http://localhost:3000",
        changeOrigin: true,
      },
    },
  },
  build: {
    rollupOptions: {
      input: path.resolve(projectRoot, "tenant-admin.html"),
    },
  },
  optimizeDeps: {
    include: ["firebase/app", "firebase/auth"],
  },
  resolve: {
    alias: {
      "@": path.resolve(projectRoot, "./src"),
    },
  },
});
