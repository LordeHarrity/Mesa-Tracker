import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const root = fileURLToPath(new URL(".", import.meta.url));
// O Owlbear carrega a extensão a partir de outro domínio, então o CORS é obrigatório.
const cors = { origin: "https://www.owlbear.rodeo" };

export default defineConfig({
  plugins: [react()],
  server: { cors, port: 5173, strictPort: true },
  preview: { cors, port: 5173, strictPort: true },
  build: {
    rollupOptions: {
      input: {
        panel: resolve(root, "index.html"),
        background: resolve(root, "background.html"),
      },
    },
  },
});
