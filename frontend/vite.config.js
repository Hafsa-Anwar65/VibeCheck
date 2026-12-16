import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The FastAPI server serves static/index.html at "/" and the folder at "/static".
// So we build straight into ../static and point asset URLs at /static/.
export default defineConfig({
  plugins: [react()],
  base: "/static/",
  build: {
    outDir: "../static",
    emptyOutDir: true,
    // Fixed names, so a rebuild replaces the old files instead of piling up new ones.
    rollupOptions: {
      output: {
        entryFileNames: "assets/app.js",
        chunkFileNames: "assets/[name].js",
        assetFileNames: (info) =>
          info.names?.some((n) => n.endsWith(".css")) ? "assets/app.css" : "assets/[name][extname]",
      },
    },
  },
  server: {
    // `npm run dev` while `python server.py` runs: API calls go to FastAPI.
    proxy: { "/api": "http://127.0.0.1:8000" },
  },
});
