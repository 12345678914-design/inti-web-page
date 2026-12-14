import { defineConfig } from "vite";
import { resolve } from "node:path";

// base relativa: la misma build sirve en GitHub Pages (/inti-web-page/),
// en Vercel/Netlify o en cualquier carpeta de un servidor.
export default defineConfig({
  base: "./",
  build: {
    target: "es2022",
    rollupOptions: {
      input: {
        inicio: resolve(import.meta.dirname, "index.html"),
        terminos: resolve(import.meta.dirname, "terminos.html"),
      },
    },
  },
});
