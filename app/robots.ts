import type { MetadataRoute } from "next";
import { getSiteURL } from "../lib/site.ts";

const robots = (): MetadataRoute.Robots => ({
  rules: { userAgent: "*", allow: "/", disallow: "/api/" },
  sitemap: new URL("/sitemap.xml", getSiteURL()).href,
});

export default robots;
