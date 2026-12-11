import { readFileSync } from "node:fs";

import { minifyTemplateLiterals } from "rollup-plugin-minify-template-literals";
import type { PluginOption } from "vite";
import { defineConfig } from "vitest/config";

const packageJson = JSON.parse(readFileSync(new URL("./package.json", import.meta.url), "utf8")) as {
  version: string;
};

export default defineConfig({
  // The bundler leaves the text inside Lit's css/html/svg templates alone.
  plugins: [
    // Typed against Rollup's plugin type, which Vite (rolldown) does not install.
    minifyTemplateLiterals({
      include: ["src/**/*.ts"],
      // A font list on its own is not a stylesheet, so lightningcss rejects it.
      exclude: ["src/styles/fonts.ts"],
    }) as PluginOption,
  ],
  server: {
    open: true,
  },
  define: {
    __CARD_VERSION__: JSON.stringify(packageJson.version),
  },
  build: {
    lib: {
      entry: "src/main.ts",
      formats: ["es"],
      fileName: () => "bedtime-buddies-card.js",
    },
    outDir: "dist",
    emptyOutDir: true,
    // Vite does not minify whitespace in ES library builds.
    minify: "oxc",
    rolldownOptions: {
      output: {
        minify: true,
        // The font's licence asks to travel with it; the minifier drops comments.
        postBanner: "/*! Nunito, Copyright 2014 The Nunito Project Authors"
          + " (https://github.com/googlefonts/nunito), SIL Open Font License 1.1 */",
      },
    },
    sourcemap: false,
    target: "es2022",
    reportCompressedSize: true,
  },
  test: {
    environment: "happy-dom",
    include: ["src/**/*.spec.ts"],
  },
});
