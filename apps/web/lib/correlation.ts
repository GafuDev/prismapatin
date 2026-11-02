/**
 * lib/correlation.ts
 *
 * Propaga un correlationId por toda la cadena de una peticion usando AsyncLocalStorage.
 * Compatible con Node.js >= 16 y con el runtime de Next.js App Router (edge NO soportado).
 *
 * USO:
 *   - En middleware o RSC: runWithCorrelationId(requestId, async () => { ... })
 *   - En cualquier Server Action o servicio: getCorrelationId()
 */

import { AsyncLocalStorage } from "async_hooks";

interface CorrelationStore {
  correlationId: string;
}

export const correlationStore = new AsyncLocalStorage<CorrelationStore>();

/**
 * Retorna el correlationId activo en el contexto actual.
 * Devuelve "no-correlation-id" si se llama fuera de un contexto instrumentado.
 */
export function getCorrelationId(): string {
  return correlationStore.getStore()?.correlationId ?? "no-correlation-id";
}

/**
 * Ejecuta `fn` dentro de un contexto que expone `correlationId` a todo
 * el call-stack que use `getCorrelationId()`.
 */
export async function runWithCorrelationId<T>(
  id: string,
  fn: () => Promise<T>
): Promise<T> {
  return correlationStore.run({ correlationId: id }, fn);
}

