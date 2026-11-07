/**
 * page.tsx — Server Component de verificación de consentimiento parental (Fase 4 & 9).
 */
import Link from "next/link";
import { verifyGuardianConsentAction } from "../../actions/member-actions";

interface ConsentPageProps {
  searchParams: Promise<{ token?: string }>;
}

export default async function GuardianConsentPage(props: ConsentPageProps) {
  const { token } = await props.searchParams;

  if (!token) {
    return <ConsentCard status="INVALID_TOKEN" />;
  }

  const result = await verifyGuardianConsentAction(token);

  if (result.success) {
    return <ConsentCard status="SUCCESS" />;
  }

  return <ConsentCard status={result.error === "TOKEN_EXPIRED" ? "TOKEN_EXPIRED" : "INVALID_TOKEN"} />;
}

interface ConsentCardProps {
  status: "SUCCESS" | "TOKEN_EXPIRED" | "INVALID_TOKEN";
}

function ConsentCard({ status }: ConsentCardProps) {
  const config = getStatusConfig(status);

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50/50 p-4">
      <div className="w-full max-w-md rounded-4xl border border-pink-50 bg-white p-8 text-center shadow-sm">
        <div className={`mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full ${config.iconBg}`}>
          <span className="text-2xl" role="img" aria-label={config.title}>{config.icon}</span>
        </div>
        <h1 className="mb-2 text-2xl font-bold text-gray-900">{config.title}</h1>
        <p className="mb-6 text-sm text-gray-600">{config.description}</p>
        <Link
          href={config.ctaHref}
          className="inline-block w-full rounded-full bg-pink-400 py-3 text-center font-semibold text-white transition hover:bg-pink-500"
        >
          {config.ctaText}
        </Link>
      </div>
    </div>
  );
}

function getStatusConfig(status: ConsentCardProps["status"]) {
  if (status === "SUCCESS") {
    return {
      iconBg: "bg-green-100",
      icon: "✅",
      title: "Consentimiento verificado",
      description: "La cuenta de tu deportista ha sido activada correctamente. Ya puede iniciar sesión.",
      ctaHref: "/auth/login",
      ctaText: "Ir al login",
    };
  }
  if (status === "TOKEN_EXPIRED") {
    return {
      iconBg: "bg-amber-100",
      icon: "⏳",
      title: "El enlace expiró",
      description: "El enlace expiró. Contacta a tu club.",
      ctaHref: "/auth/login",
      ctaText: "Volver al inicio",
    };
  }
  return {
    iconBg: "bg-red-100",
    icon: "❌",
    title: "Enlace inválido",
    description: "Este enlace de consentimiento no es válido o ya fue utilizado anteriormente.",
    ctaHref: "/auth/login",
    ctaText: "Volver al inicio",
  };
}

