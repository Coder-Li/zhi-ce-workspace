import { resolve } from "node:path";

import react from "@vitejs/plugin-react";
import { defineConfig } from "electron-vite";

const root = __dirname;

export default defineConfig({
  main: {
    build: {
      outDir: resolve(root, "out/main"),
      rollupOptions: {
        output: {
          entryFileNames: "[name].mjs",
        },
      },
    },
  },
  preload: {
    build: {
      outDir: resolve(root, "out/preload"),
      rollupOptions: {
        input: {
          electron: resolve(root, "src/preload/electron.ts"),
        },
        output: {
          entryFileNames: "[name].mjs",
        },
      },
    },
  },
  renderer: {
    root: resolve(root, "src/renderer"),
    plugins: [react()],
    build: {
      outDir: resolve(root, "out/renderer"),
    },
  },
});
