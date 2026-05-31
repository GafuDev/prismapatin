import { NextResponse } from "next/server";
import { ZodError } from "zod";
import type { ApiError } from "@repo/types";
import { maxBodyBytes } from "./limits";

const requestTimeoutMs = 8_000;

export function jsonError(error: unknown, status = 500): NextResponse<ApiError> {
  try {
    const message =
      error instanceof ZodError ? "Invalid request payload" : publicMessage(error, status);
    return NextResponse.json({ error: message }, { status });
  } catch {
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}

export function errorStatus(error: unknown, fallback = 500): number {
  try {
    if (isPayloadTooLarge(error)) return 413;
    if (error instanceof Error && error.message === "Unauthorized") return 401;
    return fallback;
  } catch {
    return 500;
  }
}

export async function readJson(request: Request): Promise<unknown> {
  try {
    assertBodySize(request);
    const body = await request.text();
    assertTextSize(body);
    return JSON.parse(body) as unknown;
  } catch (error) {
    if (isPayloadTooLarge(error)) throw new Error("Request body too large");
    throw new Error(`Invalid JSON body: ${(error as Error).message}`);
  }
}

export async function withApiTimeout<T>(work: Promise<T>): Promise<T> {
  try {
    const timeout = new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error("Request timed out")), requestTimeoutMs);
    });
    return await Promise.race([work, timeout]);
  } catch (error) {
    throw error instanceof Error ? error : new Error("Request failed");
  }
}

function assertBodySize(request: Request): void {
  try {
    const size = Number(request.headers.get("content-length") ?? 0);
    if (size > maxBodyBytes) throw new Error("Request body too large");
  } catch (error) {
    if (isPayloadTooLarge(error)) throw error;
    throw new Error("Body validation failed");
  }
}

function assertTextSize(value: string): void {
  try {
    if (new TextEncoder().encode(value).length > maxBodyBytes)
      throw new Error("Request body too large");
  } catch (error) {
    if (isPayloadTooLarge(error)) throw error;
    throw new Error("Body validation failed");
  }
}

function publicMessage(error: unknown, status: number): string {
  if (isPayloadTooLarge(error)) return "Request body too large";
  if (status === 401) return "Unauthorized";
  if (status === 403) return "Forbidden";
  if (status === 404) return "Not found";
  if (status === 413) return "Request body too large";
  if (status === 429) return "Too many requests";
  if (status >= 500) return "Internal error";
  return "Invalid request";
}

function isPayloadTooLarge(error: unknown): boolean {
  try {
    return error instanceof Error && error.message === "Request body too large";
  } catch {
    return false;
  }
}
