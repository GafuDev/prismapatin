/**
 * lib/correlation.ts
 * Propagacion de correlationId via AsyncLocalStorage en apps/web.
 */
import { AsyncLocalStorage } from "async_hooks";

interface CorrelationStore {
  correlationId: string;
}

export const correlationStore = new AsyncLocalStorage<CorrelationStore>();

export function getCorrelationId(): string {
  return correlationStore.getStore()?.correlationId ?? "no-correlation-id";
}

export async function runWithCorrelationId<T>(
  id: string,
  fn: () => Promise<T>
): Promise<T> {
  return correlationStore.run({ correlationId: id }, fn);
}
