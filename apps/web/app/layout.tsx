import * as React from "react";
import type { Metadata } from "next";
import { getServerSession } from "next-auth";
import { authOptions } from "@repo/auth";
import { prisma } from "@repo/db";
import "./globals.css";
import ServiceWorkerRegister from "../components/pwa/ServiceWorkerRegister"
import SessionProvider from "../components/providers/SessionProvider";

export const metadata: Metadata = {
  title: {
    default: "Prisma Patín | Club de Patinaje Artístico",
    template: "%s | Prisma Patín",
  },
  description:
    "Club de Patinaje Artístico en Santiago, Chile. Formamos atletas con alma de artistas a través de la técnica, disciplina y pasión sobre ruedas.",
  keywords: [
    "patinaje artístico",
    "clases de patinaje",
    "Santiago",
    "Chile",
    "deporte artístico",
    "Prisma Patín",
  ],
  authors: [{ name: "Prisma Patín" }],
  openGraph: {
    title: "Prisma Patín | Club de Patinaje Artístico",
    description: "Deslízate, brilla e inspira con nosotros en Santiago.",
    url: "https://prismapatin.com",
    siteName: "Prisma Patín",
    locale: "es_CL",
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
  },
};

// Genera la hoja de estilos dinámica con las variables de marca del tenant
function buildBrandCss(tenant: { primaryColor: string; secondaryColor: string; accentColor: string } | null): string {
  return `
    :root {
      --brand-primary: ${tenant?.primaryColor ?? "#F472B6"};
      --brand-secondary: ${tenant?.secondaryColor ?? "#A78BFA"};
      --brand-accent: ${tenant?.accentColor ?? "#FBBF24"};
    }
  `;
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const session = await getServerSession(authOptions);
  const tenant = session?.user?.tenantId
    ? await prisma.tenant.findUnique({
        where: { id: session.user.tenantId },
        select: { primaryColor: true, secondaryColor: true, accentColor: true },
      })
    : null;

  const brandVars = buildBrandCss(tenant);

  return (
    <html lang="es">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=5, viewport-fit=cover" />
        <style dangerouslySetInnerHTML={{ __html: brandVars }} />
        <meta name="theme-color" content="#F472B6" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="Prisma Patín" />
        <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />
      </head>
      <body className="bg-[#F8FAFC] text-[#0F172A]">
         <ServiceWorkerRegister />
        <SessionProvider>{children}</SessionProvider>
      </body>
    </html>
  );
}
