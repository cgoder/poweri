import { defineConfig } from "vite";
import path from "node:path";

// Builds the PowerI desktop shell frontend (desktop/src-tauri/shell/).
// Kept outside web/ so upstream agegr/pi-web stays clean.
export default defineConfig({
  root: "src-tauri/shell",
  clearScreen: false,
  server: {
    port: 1420,
    strictPort: true,
  },
  envPrefix: ["VITE_", "TAURI_"],
  build: {
    target: process.env.TAURI_ENV_PLATFORM === "windows" ? "chrome105" : "safari13",
    minify: process.env.TAURI_ENV_DEBUG ? false : "esbuild",
    sourcemap: !!process.env.TAURI_ENV_DEBUG,
    outDir: path.resolve(__dirname, "dist"),
    emptyOutDir: true,
  },
});
