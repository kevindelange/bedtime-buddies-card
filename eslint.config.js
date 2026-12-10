import js from "@eslint/js";
import stylistic from "@stylistic/eslint-plugin";
import { configs as litConfigs } from "eslint-plugin-lit";
import simpleImportSort from "eslint-plugin-simple-import-sort";
import globals from "globals";
import tseslint from "typescript-eslint";

export default tseslint.config(
  { ignores: ["dist/", "node_modules/", "coverage/"] },
  js.configs.recommended,
  ...tseslint.configs.strictTypeChecked,
  litConfigs["flat/recommended"],
  stylistic.configs.customize({
    indent: 2,
    quotes: "double",
    semi: true,
    commaDangle: "always-multiline",
    braceStyle: "1tbs",
    arrowParens: true,
  }),
  {
    plugins: { "simple-import-sort": simpleImportSort },
    rules: {
      "simple-import-sort/imports": "error",
      "simple-import-sort/exports": "error",
      "@stylistic/max-len": ["error", { code: 100, ignoreUrls: true, ignoreStrings: true, ignoreTemplateLiterals: true }],
      "@stylistic/quotes": ["error", "double", { avoidEscape: true }],
      "@stylistic/operator-linebreak": ["error", "before"],
      // A word, not a letter: `width`, not `w`. Coordinates are x and y; `_` is a value not used.
      "id-length": ["error", { min: 2, exceptions: ["x", "y", "_"], properties: "never" }],
    },
  },
  {
    languageOptions: {
      globals: { ...globals.browser },
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      "@typescript-eslint/restrict-template-expressions": ["error", { allowNumber: true }],
    },
  },
  {
    files: ["src/**/*.spec.ts"],
    rules: {
      "@typescript-eslint/no-non-null-assertion": "off",
      // Home Assistant rejects with plain `{ code, message }` objects; tests mimic that.
      "@typescript-eslint/prefer-promise-reject-errors": "off",
    },
  },
  {
    files: ["eslint.config.js"],
    extends: [tseslint.configs.disableTypeChecked],
  },
);
