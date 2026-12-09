/**
 * ESLint flat configuration. Formatting is enforced by @stylistic (4-space
 * indent, double quotes, semicolons); correctness by typescript-eslint with
 * type information so unawaited Playwright calls are reported.
 */
import js from "@eslint/js";
import stylistic from "@stylistic/eslint-plugin";
import { defineConfig, globalIgnores } from "eslint/config";
import tseslint from "typescript-eslint";

export default defineConfig(
    globalIgnores([
        "node_modules/",
        "test-results/",
        "playwright-report/",
        "blob-report/",
        "reports/",
        ".auth/",
    ]),
    js.configs.recommended,
    tseslint.configs.recommendedTypeChecked,
    stylistic.configs.customize({
        indent: 4,
        quotes: "double",
        semi: true,
        jsx: false,
        braceStyle: "1tbs",
        commaDangle: "always-multiline",
        arrowParens: true,
    }),
    {
        languageOptions: {
            parserOptions: {
                projectService: true,
                tsconfigRootDir: import.meta.dirname,
            },
        },
        rules: {
            "curly": ["error", "all"],
            "eqeqeq": ["error", "always"],
            "func-style": ["error", "declaration", { allowArrowFunctions: false }],
            "no-console": "error",
            "@stylistic/max-len": ["error", {
                code: 120,
                ignoreUrls: true,
                ignoreStrings: true,
                ignoreTemplateLiterals: true,
                ignoreRegExpLiterals: true,
            }],
            "@typescript-eslint/consistent-type-definitions": ["error", "interface"],
            "@typescript-eslint/consistent-type-imports": ["error", { prefer: "type-imports" }],
            "@typescript-eslint/explicit-function-return-type": ["error", { allowExpressions: true }],
            "@typescript-eslint/no-floating-promises": "error",
        },
    },
    {
        files: ["**/*.mjs"],
        extends: [tseslint.configs.disableTypeChecked],
        rules: {
            "@typescript-eslint/explicit-function-return-type": "off",
        },
    },
);
