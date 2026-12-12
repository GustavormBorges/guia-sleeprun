import type { NextConfig } from "next";

// Site 100% estático: sem banco, sem servidor. Cache Components e Partial
// Prefetching ainda não são compatíveis com `output: "export"`.
// No GitHub Pages o site fica em /guia-sleeprun, então o deploy define
// GITHUB_PAGES=true para aplicar esse prefixo. Localmente não há prefixo.
const basePath = process.env.GITHUB_PAGES === "true" ? "/guia-sleeprun" : "";

const nextConfig: NextConfig = {
  output: "export",
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  trailingSlash: true,
  basePath,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
