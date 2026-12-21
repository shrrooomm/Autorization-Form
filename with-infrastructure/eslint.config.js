import js from "@eslint/js";
import globals from "globals";
import tseslint from "typescript-eslint";
import { defineConfig, globalIgnores } from "eslint/config";
import eslintConfigPrettier from "eslint-config-prettier/flat";

export default defineConfig([
    globalIgnores(["dist/**", "coverage/**"]),

    {
        files: ["**/*.ts"],

        extends: [js.configs.recommended, tseslint.configs.strictTypeChecked],

        languageOptions: {
            globals: globals.browser,

            parserOptions: {
                projectService: true,
                tsconfigRootDir: import.meta.dirname,
            },
        },

        rules: {
            eqeqeq: "error",
            "prefer-const": "error",
            "no-var": "error",
            curly: "error",
            "@typescript-eslint/no-explicit-any": "error",
            "@typescript-eslint/restrict-template-expressions": [
                "error",
                {
                    allowNumber: true,
                    allowAny: false,
                    allowBoolean: false,
                    allowNullish: false,
                    allowRegExp: false,
                    allowNever: false,
                },
            ],
        },
    },

    eslintConfigPrettier,
]);
