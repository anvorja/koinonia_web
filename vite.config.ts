import { resolve } from "node:path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vitest/config"

const backend = process.env.BACKEND_URL ?? "http://localhost:8080"

// The browser sees a single origin, as in production: the session cookie never
// crosses sites. The Host header is kept so the backend builds the right
// return address after signing in.
const proxy = Object.fromEntries(
  ["/api", "/bff", "/oauth2", "/login/oauth2", "/logout"].map((path) => [
    path,
    { target: backend, changeOrigin: false },
  ])
)

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": resolve(import.meta.dirname, "./src"),
    },
  },
  build: {
    rolldownOptions: { input: ["index.html", "actualizando.html"] },
  },
  server: { port: 5173, strictPort: true, proxy },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: "./src/test/setup.ts",
  },
})
