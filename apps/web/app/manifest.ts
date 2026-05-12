import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Prisma Patín | Club de Patinaje Artístico",
    short_name: "Prisma",
    description: "Club de Patinaje Artístico",
    start_url: "/",
    display: "standalone",
    background_color: "#F8FAFC",
    theme_color: "#F472B6",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
    ],
  };
}
