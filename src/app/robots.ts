import type { MetadataRoute } from "next";
import { absolute } from "@/lib/seo";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin/", "/ar/client/", "/en/client/", "/ar/insights/", "/en/insights/", "/ar/lost/", "/en/lost/", "/ar/offline/", "/en/offline/"],
      },
    ],
    sitemap: absolute("/sitemap.xml"),
  };
}
