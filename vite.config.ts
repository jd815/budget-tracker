import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  root: "src/web",
  plugins: [react()],
  server: { port: 5173, proxy: { "^/api/": `http://localhost:${process.env.API_PORT ?? 3001}` } },
  test: { root: process.cwd(), include: ["src/**/*.test.ts"] },
  build: { outDir: "../../dist", emptyOutDir: true },
});
