import js from "@eslint/js";
import globals from "globals";

export default [
  { ignores: ["node_modules/**"] },
  js.configs.recommended,
  { files: ["web/*.js"], languageOptions: { globals: globals.browser } },
  {
    files: ["tests/*.cjs"],
    languageOptions: { sourceType: "commonjs", globals: globals.node },
  },
];
