import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // The app loads data client-side inside effects (fetch-on-mount with
      // loading/error state) and resets controlled dialog forms when opened.
      // These are intentional, supported React patterns, so this compiler-only
      // rule is turned off rather than rewriting every data-loading component.
      "react-hooks/set-state-in-effect": "off",
    },
  },
  {
    // Bespoke GSAP-driven landing page: the animation modules (gsap, lenis)
    // are dynamically imported and loosely typed, and the decorative artwork is
    // positioned with CSS classes, so next/image doesn't fit.
    files: ["src/components/landing/luma-landing.tsx"],
    rules: {
      "@typescript-eslint/no-explicit-any": "off",
      "@next/next/no-img-element": "off",
    },
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
]);

export default eslintConfig;
