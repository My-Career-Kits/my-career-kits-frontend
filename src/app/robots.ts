import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/dashboard", "/settings", "/blog/new"],
    },
    sitemap: "https://mycareerkits.com/sitemap.xml",
  };
}