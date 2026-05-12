import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://prismapatin.com";
  
  const routes = [
    "",
    "/nosotros",
    "/clases",
    "/blog",
    "/galeria",
    "/contacto",
    "/join",
    "/info",
    "/legal/terminos",
    "/legal/privacidad",
    "/legal/cookies",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1 : 0.8,
  }));

  return routes;
}
