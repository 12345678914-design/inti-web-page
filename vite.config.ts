import { defineConfig } from "vite";

// base relativa: la misma build sirve en GitHub Pages (/inti-web-page/),
// en Vercel/Netlify o en cualquier carpeta de un servidor.
export default defineConfig({
  base: "./",
  build: { target: "es2022" },
});
