import type { MetadataRoute } from "next";
import { URL_DO_SITE } from "@/lib/enderecos";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${URL_DO_SITE}/sitemap.xml` };
}
