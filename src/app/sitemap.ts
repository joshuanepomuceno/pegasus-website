import type { MetadataRoute } from "next";
import { productList } from "@/content/products";
import { getSiteUrl } from "@/lib/site";

const routes = ["/", "/about", "/products", ...productList.map((p) => p.href), "/solutions", "/contact", "/privacy"];

export default function sitemap(): MetadataRoute.Sitemap {
  const base = getSiteUrl();
  return routes.map((path) => ({
    url: `${base}${path === "/" ? "" : path}`,
    changeFrequency: "monthly",
    priority: path === "/" ? 1 : path.startsWith("/products") ? 0.8 : 0.6,
  }));
}
