/**
 * use-realtime-poll.ts — Hook para autorefresco periódico en páginas del dashboard.
 */
import { useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";

export interface RealtimePollOptions {
  intervalMs?: number;
  enabled?: boolean;
}

export function useRealtimePoll(options: RealtimePollOptions = {}) {
  const { intervalMs = 20000, enabled = true } = options;
  const router = useRouter();
  const [, startTransition] = useTransition();

  useEffect(() => {
    if (!enabled || intervalMs <= 0 || typeof window === "undefined") {
      return;
    }

    const timer = setInterval(() => {
      if (typeof document !== "undefined" && document.visibilityState === "visible") {
        startTransition(() => {
          router.refresh();
        });
      }
    }, intervalMs);

    return () => clearInterval(timer);
  }, [intervalMs, enabled, router]);
}
