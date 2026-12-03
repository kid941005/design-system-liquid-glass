import { defineConfig } from "tsdown";

// tsdown 0.23 configuration.
// Two entries: index (public barrel = UI + optics namespace) and ui (React components subpath).
// Building ui separately keeps the package.json "./ui" export -> dist/ui.* valid.
// React is external so nothing from React is bundled (no runtime deps).
// banner injects "use client" (the source already has one in ui.tsx, harmless duplicate).
// copy ships the static CSS next to the JS (CSS is never imported from JS).
export default defineConfig({
  entry: {
    index: "assets/index.ts",
    ui: "assets/ui.tsx",
  },
  format: ["esm", "cjs"],
  dts: true,
  clean: true,
  platform: "neutral",
  target: "es2020",
  external: [
    "react",
    "react-dom",
    "react-dom/client",
    "react/jsx-runtime",
    "react/jsx-dev-runtime",
  ],
  banner: { js: '"use client";' },
  copy: ["assets/tokens.css", "assets/components.css"],
});
