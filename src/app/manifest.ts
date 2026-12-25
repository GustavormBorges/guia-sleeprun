import type { MetadataRoute } from "next";

export const dynamic = "force-static";

// No GitHub Pages o site fica em /guia-sleeprun; o deploy define GITHUB_PAGES=true.
const base = process.env.GITHUB_PAGES === "true" ? "/guia-sleeprun" : "";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Guia SleepReRun (não oficial)",
    short_name: "Guia SleepReRun",
    description:
      "Todas as partidas da série SleepReRun do GM Krikor: busca por abertura, resultado e fala, e resumos de cada episódio.",
    lang: "pt-BR",
    id: `${base}/`,
    start_url: `${base}/`,
    scope: `${base}/`,
    display: "standalone",
    background_color: "#0b1b32",
    theme_color: "#0b1b32",
    icons: [
      { src: `${base}/icone-192.png`, sizes: "192x192", type: "image/png", purpose: "any" },
      { src: `${base}/icone-512.png`, sizes: "512x512", type: "image/png", purpose: "any" },
      { src: `${base}/icone-mascaravel-512.png`, sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
