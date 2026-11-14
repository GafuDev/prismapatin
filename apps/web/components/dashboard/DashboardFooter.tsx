import * as React from "react";
import Link from "next/link";
import Image from "next/image";

interface DashboardFooterProps {
  tenantName: string;
  city?: string | null;
  country?: string | null;
  instagramUrl?: string | null;
  website?: string | null;
  contactEmail?: string | null;
  logoUrl?: string | null;
}

function FooterLogo({ logoUrl, tenantName }: { logoUrl?: string | null; tenantName: string }) {
  if (logoUrl) {
    return (
      <div className="flex justify-center">
        <Image
          src={logoUrl}
          alt={`Logo de ${tenantName}`}
          width={64}
          height={64}
          className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm object-cover border-2 border-white/30"
          unoptimized
        />
      </div>
    );
  }
  return (
    <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm border-2 border-white/30 mx-auto">
      <span className="text-white font-black text-2xl">
        {tenantName.charAt(0).toUpperCase()}
      </span>
    </div>
  );
}

function FooterNav({
  contactEmail,
  website,
  instagramUrl,
}: Pick<DashboardFooterProps, "contactEmail" | "website" | "instagramUrl">) {
  return (
    <nav className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-xs font-bold text-white/90 pt-2">
      <Link href="/legal/privacidad" className="hover:text-white hover:underline">Privacidad</Link>
      <Link href="/legal/terminos" className="hover:text-white hover:underline">Términos</Link>
      <Link href="/legal/cookies" className="hover:text-white hover:underline">Cookies</Link>
      {contactEmail ? (
        <a href={`mailto:${contactEmail}`} className="hover:text-white hover:underline">Contacto</a>
      ) : (
        <Link href="/contacto" className="hover:text-white hover:underline">Contacto</Link>
      )}
      {website && (
        <a href={website} target="_blank" rel="noopener noreferrer" className="hover:text-white hover:underline">Sitio web</a>
      )}
      {instagramUrl && (
        <a href={instagramUrl} target="_blank" rel="noopener noreferrer" className="hover:text-white hover:underline">Instagram</a>
      )}
    </nav>
  );
}

function FooterTopFade() {
  return (
    <div
      className="absolute top-0 left-0 right-0 h-16 pointer-events-none z-10"
      style={{
        background: "linear-gradient(to bottom, rgba(248,250,252,0.35) 0%, transparent 100%)",
      }}
      aria-hidden
    />
  );
}

function FooterBackground() {
  return (
    <>
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(135deg, var(--brand-primary, #F472B6) 0%, var(--brand-secondary, #A78BFA) 100%)",
        }}
        aria-hidden
      />
      <div
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: "radial-gradient(circle, white 1px, transparent 1px)",
          backgroundSize: "20px 20px",
        }}
        aria-hidden
      />
      <FooterTopFade />
    </>
  );
}

export default function DashboardFooter({
  tenantName,
  city,
  country,
  instagramUrl,
  website,
  contactEmail,
  logoUrl,
}: DashboardFooterProps) {
  const location = [city, country].filter(Boolean).join(", ");
  const year = new Date().getFullYear();

  return (
    <footer
      className="mt-12 pb-20 md:pb-8 relative overflow-hidden rounded-t-3xl"
      style={{
        backgroundColor: "#F472B6",
        backgroundImage: "linear-gradient(135deg, #F472B6 0%, #A78BFA 100%)",
      }}
    >
      <FooterBackground />
      <div className="relative max-w-4xl mx-auto px-6 py-10 text-center text-white space-y-4">
        <FooterLogo logoUrl={logoUrl} tenantName={tenantName} />
        <div>
          <p className="text-xl font-black tracking-tight">{tenantName}</p>
          {location && <p className="text-sm font-bold text-white/80 mt-1">{location}</p>}
        </div>
        <FooterNav contactEmail={contactEmail} website={website} instagramUrl={instagramUrl} />
        <div className="pt-4 border-t border-white/20">
          <p className="text-[10px] text-white/70">Prisma Patín © {year} · Powered by Prisma Patín</p>
        </div>
      </div>
    </footer>
  );
}
