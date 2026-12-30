import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["{app,components}/**/*.{js,jsx,ts,tsx}"],
    ignores: ["components/ui/**"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: "JSXOpeningElement[name.name=/^(button|table|input|select|textarea)$/]",
          message: "Use the corresponding component from components/ui.",
        },
        ...["Literal[value", "TemplateElement[value.raw"].map((prefix) => ({
          selector: prefix + String.raw`=/#(?:[a-f0-9]{3,4}|[a-f0-9]{6}|[a-f0-9]{8})\b|\b(?:rgba?|hsla?|hwb|oklch|oklab|lab|lch|color)\(/i]`,
          message: "Use a shared theme color from app/globals.css.",
        })),
      ],
    },
  },
  {
    files: ["{app,components}/**/*.{js,jsx,ts,tsx}"],
    rules: {
      "no-restricted-imports": ["error", {
        patterns: [{
          regex: "^(?!@/lib/data$)(?:.*/)?lib/data(?:/.*)?$",
          message: "Import data only from @/lib/data.",
        }],
      }],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
