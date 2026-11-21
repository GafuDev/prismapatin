/**
 * RealtimeProvider.tsx — Proveedor de autorefresco real-time para el Dashboard.
 */
"use client";

import { usePathname } from "next/navigation";
import { useRealtimePoll } from "../../lib/use-realtime-poll";

// Rutas donde no queremos interrumpir la interacción del usuario con formularios
const EXCLUDED_PATHS = [
  "/dashboard/settings/account",
  "/dashboard/settings/security",
];

export default function RealtimeProvider() {
  const pathname = usePathname();
  const isExcluded = EXCLUDED_PATHS.some((path) => pathname?.startsWith(path));

  useRealtimePoll({
    intervalMs: isExcluded ? 0 : 20000,
    enabled: !isExcluded,
  });

  return null;
}
