import type { Metadata } from "next";
//import Link from "next/link";
import "./globals.css";

import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";

export const metadata: Metadata = {
  title: {
    default: "Prisma Patín | Club de Patinaje Artístico",
    template: "%s | Prisma Patín"
  },
  description:
    "Club de Patinaje Artístico en Santiago, Chile. Formamos atletas con alma de artistas a través de la técnica, disciplina y pasión sobre ruedas.",
  keywords: [
    "patinaje artístico",
    "clases de patinaje",
    "Santiago",
    "Chile",
    "deporte artístico",
    "Prisma Patín"
  ],
  authors: [{ name: "Prisma Patín" }],
  openGraph: {
    title: "Prisma Patín | Club de Patinaje Artístico",
    description: "Deslízate, brilla e inspira con nosotros en Santiago.",
    url: "https://prismapatin.com",
    siteName: "Prisma Patín",
    locale: "es_CL",
    type: "website"
  },
  robots: {
    index: true,
    follow: true
  }
};

import SessionProvider from "../components/providers/SessionProvider";

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  try {
    return (
      <html lang="es">
        {/* body usa el fondo claro del sistema de diseño — nunca oscuro global */}
        <body className="bg-[#F8FAFC] text-[#0F172A]">
          <SessionProvider>
            <Header />
            <main className="pt-32 min-h-screen">{children}</main>
            <Footer />
          </SessionProvider>
        </body>
      </html>
    );
  } catch {
    return (
      <html lang="en">
        <body>Application shell unavailable.</body>
      </html>
    );
  }
}
