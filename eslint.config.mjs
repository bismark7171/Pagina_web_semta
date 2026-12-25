import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// Mismas reglas que el antiguo .eslintrc.json (next/core-web-vitals + next/typescript).
export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      "@typescript-eslint/no-unused-vars": [
        "error",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
          caughtErrorsIgnorePattern: "^_",
        },
      ],
      // eslint-plugin-react-hooks 7 (llega con eslint-config-next 16) suma reglas
      // pensadas para el React Compiler, que este sitio no usa. Marcan patrones
      // válidos sin compilador (cerrar el menú al cambiar de página, banderas de
      // hidratación, refs de animación). Se mantienen apagadas para conservar el
      // mismo estándar que con Next 14; rules-of-hooks y exhaustive-deps siguen activas.
      "react-hooks/set-state-in-effect": "off",
      "react-hooks/refs": "off",
      "react-hooks/purity": "off",
      "react-hooks/immutability": "off",
      "react-hooks/error-boundaries": "off",
    },
  },
  globalIgnores([".next/**", ".next-*/**", "out/**", "build/**", "coverage/**", "next-env.d.ts"]),
]);
