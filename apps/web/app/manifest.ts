import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Prisma Patín — Gestión Deportiva",
    short_name: "Prisma Patín",
    description: "Gestión y gamificación para clubes de patinaje artístico.",
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#F8FAFC",
    theme_color: "#F472B6",
    lang: "es-CL",
    dir: "ltr",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    categories: ["sports", "education", "productivity"],
    shortcuts: [
      { name: "Mi Perfil", url: "/dashboard/profile", description: "Ver perfil y progreso" },
      { name: "Misiones", url: "/dashboard/missions", description: "Misiones del día" },
      { name: "Ranking", url: "/dashboard/ranking", description: "Top del club" },
    ],
  };
}
