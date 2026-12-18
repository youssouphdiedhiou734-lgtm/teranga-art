import type { MetadataRoute } from "next";
import { env } from "@/lib/env";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Espaces privés : jamais indexés (ils exigent de toute façon une connexion).
      disallow: ["/admin", "/compte", "/commande", "/panier"],
    },
    sitemap: `${env.siteUrl}/sitemap.xml`,
  };
}
