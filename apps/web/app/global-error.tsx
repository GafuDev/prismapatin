"use client";

/**
 * global-error.tsx — Error boundary global de Next.js App Router.
 *
 * Se activa únicamente cuando error.tsx del segmento raíz no puede
 * manejar el error (p. ej., fallo dentro del layout raíz).
 * Debe incluir sus propios <html> y <body> porque reemplaza
 * completamente el layout cuando se activa.
 *
 * SEGURIDAD: mensaje amigable, cero exposición de SQL ni stack interno.
 */
import { useEffect } from "react";
import { logger } from "@repo/logger";

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    // Log mínimo sin internals — el digest correlaciona con el servidor
    logger.error("[GlobalErrorBoundary] Error global no capturado", {
      context: "global-error-boundary",
      data: {
        message: error.message,
        digest: error.digest ?? "sin-digest"
      }
    });
  }, [error]);

  return (
    <html lang="es">
      <body
        style={{
          margin: 0,
          fontFamily: "system-ui, sans-serif",
          background: "#F8FAFC",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "100vh"
        }}
      >
        <div
          role="alert"
          style={{ textAlign: "center", padding: "2rem", maxWidth: "480px" }}
        >
          <span style={{ fontSize: "3rem" }} aria-hidden="true">
            🚨
          </span>
          <h1 style={{ color: "#0F172A", fontWeight: 900, marginTop: "1rem" }}>
            Error crítico de la aplicación
          </h1>
          <p style={{ color: "#64748B", fontSize: "0.9rem", marginTop: "0.5rem" }}>
            Algo falló en la carga de la página. Por favor recarga o contacta al administrador si el
            problema continúa.
          </p>
          <button
            onClick={reset}
            style={{
              marginTop: "1.5rem",
              padding: "0.6rem 1.5rem",
              borderRadius: "0.75rem",
              background: "#F472B6",
              color: "#fff",
              fontWeight: 700,
              border: "none",
              cursor: "pointer",
              fontSize: "0.9rem"
            }}
          >
            Recargar
          </button>
        </div>
      </body>
    </html>
  );
}

