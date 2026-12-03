import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/print/", "/results-entry/"]
    },
    sitemap: "https://balisa50.github.io/sitemap.xml",
    host: "https://balisa50.github.io"
  };
}
