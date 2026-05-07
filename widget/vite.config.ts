import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "../src"),
    },
  },
  define: {
    "process.env.NODE_ENV": JSON.stringify("production"),
  },
  publicDir: false,
  build: {
    lib: {
      entry: path.resolve(__dirname, "index.ts"),
      name: "ChatWidget",
      formats: ["iife"],
      fileName: () => "chat-widget.js",
    },
    outDir: path.resolve(__dirname, "../public"),
    rollupOptions: {
      output: {
        inlineDynamicImports: true,
      },
    },
    minify: "esbuild",
    cssCodeSplit: false,
  },
});
