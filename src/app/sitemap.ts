import type { MetadataRoute } from "next";
import { URL_DO_SITE, caminhosDoSite } from "@/lib/enderecos";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return caminhosDoSite().map((caminho) => ({ url: `${URL_DO_SITE}${caminho}` }));
}
