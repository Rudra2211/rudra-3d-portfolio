import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// @chibi3d/runtime hard-codes "/fonts/..."; make it relative so sub-path hosting works.
const relativeChibiFont = {
  name: "relative-chibi-font",
  transform(code, id) {
    if (id.includes("@chibi3d") && code.includes('"/fonts/helvetiker_regular.typeface.json"'))
      return code.replace('"/fonts/helvetiker_regular.typeface.json"', '"./fonts/helvetiker_regular.typeface.json"');
  },
};

// Relative base so the build runs from any static host or sub-path.
export default defineConfig({
  base: "./",
  plugins: [react(), relativeChibiFont],
  build: { chunkSizeWarningLimit: 2000 },
});
