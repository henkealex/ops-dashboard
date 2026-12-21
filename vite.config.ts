import { defineConfig } from "vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";

// Statische SPA: kein SSR, kein Nitro, kein Worker. `vite build` -> dist/
export default defineConfig({
  resolve: { tsconfigPaths: true },
  server: { host: "0.0.0.0", port: 8080, strictPort: true },
  preview: { host: "0.0.0.0", port: 4173, strictPort: true },
  plugins: [
    // Muss vor dem React-Plugin stehen.
    tanstackRouter({ target: "react", autoCodeSplitting: true }),
    tailwindcss(),
    viteReact(),
  ],
});
