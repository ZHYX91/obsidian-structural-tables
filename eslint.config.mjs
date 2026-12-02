import { defineConfig } from "eslint/config";
import obsidianmd from "eslint-plugin-obsidianmd";
import tseslint from "typescript-eslint";

const NON_PLUGIN_FILES = ["tests/**/*.ts", "scripts/**/*.mjs", "*.mjs", "*.mts"];
const disabledObsidianRules = Object.fromEntries(
  Object.keys(obsidianmd.rules).map((ruleName) => [`obsidianmd/${ruleName}`, "off"]),
);

export default defineConfig([
  {
    ignores: ["coverage/**", "dist/**", "node_modules/**"],
  },
  ...obsidianmd.configs.recommended,
  {
    files: ["**/*.{ts,mts}"],
    languageOptions: {
      parser: tseslint.parser,
      parserOptions: {
        project: "./tsconfig.json",
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  {
    ...tseslint.configs.disableTypeChecked,
    files: NON_PLUGIN_FILES,
    rules: {
      ...tseslint.configs.disableTypeChecked.rules,
      ...disabledObsidianRules,
      "@microsoft/sdl/no-inner-html": "off",
      "no-undef": "off",
      "no-unsanitized/method": "off",
      "no-unsanitized/property": "off",
    },
  },
  {
    files: ["scripts/**/*.mjs", "*.mjs"],
    languageOptions: {
      globals: {
        Buffer: "readonly",
        console: "readonly",
        process: "readonly"
      },
    },
  },
  {
    files: ["src/app/settings-tab.ts"],
    rules: {
      "@typescript-eslint/no-deprecated": "off",
      "obsidianmd/prefer-create-el": "off",
      "obsidianmd/settings-tab/prefer-setting-definitions": "off",
    },
  },
  {
    // Clipboard and cross-window rendering must create nodes in the target document.
    files: ["src/rendering/table-clipboard.ts", "src/rendering/native-table-mapping.ts",
      "src/reading/standalone-renderer.ts", "src/rendering/table-image.ts", "src/app/table-image-modal.ts", "src/app/plain-gfm-modal.ts",
      "src/editor/callout-fallback-widget.ts"],
    rules: {
      "obsidianmd/prefer-create-el": "off",
    },
  },
  {
    // This serializer produces portable clipboard HTML for external applications.
    // Its detached output must carry inline styles; Obsidian CSS classes cannot
    // travel with the clipboard. Keep the UI style rule enabled everywhere else.
    files: ["src/rendering/table-clipboard.ts"],
    rules: {
      "obsidianmd/no-static-styles-assignment": "off",
    },
  },
  {
    files: [
      "src/app/plugin.ts",
      "src/editor/table-widget.ts",
      "src/reading/table-postprocessor.ts",
      "src/reading/block-mapping.ts",
    ],
    rules: {
      "obsidianmd/prefer-create-el": "off",
      "obsidianmd/ui/sentence-case": "off",
    },
  },
]);
