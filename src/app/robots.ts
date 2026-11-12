import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      // Buscadores y asistentes de IA (ChatGPT, Claude, Perplexity, Gemini…) pueden leer la web pública
      { userAgent: "*", allow: "/", disallow: ["/panel"] },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
