"use client";

/**
 * error.tsx — Error boundary para rutas del App Router.
 *
 * Next.js lo activa automáticamente cuando un Server Component o
 * una acción dentro de la ruta lanza una excepción no capturada.
 *
 * SEGURIDAD: solo mostramos un mensaje genérico al usuario.
 * El error real queda en los logs del servidor con correlationId.
 */
import { useEffect } from "react";
import { logger } from "@repo/logger";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    // Logueamos en cliente sin exponer internals de Prisma ni stack completo
    logger.error("[ErrorBoundary] Error de renderizado capturado", {
      context: "error-boundary",
      data: {
        message: error.message,
        // digest es el hash de Next.js — útil para correlacionar con logs del servidor
        digest: error.digest ?? "sin-digest"
      }
    });
  }, [error]);

  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center h-full gap-6 p-10 text-center"
    >
      <span className="text-5xl" aria-hidden="true">
        ⚠️
      </span>
      <h2 className="text-xl font-black text-[#0F172A]">Algo salió mal</h2>
      <p className="text-sm text-[#64748B] max-w-sm">
        Ocurrió un error inesperado. Puedes intentar de nuevo o contactar al administrador si el
        problema persiste.
      </p>
      <button
        onClick={reset}
        className="px-6 py-2 rounded-xl bg-[#F472B6] text-white font-bold text-sm hover:bg-pink-500 transition-colors"
      >
        Intentar de nuevo
      </button>
    </div>
  );
}

