import { logger } from "@repo/logger";
import { getServerEnv } from "./app/lib/env";

export function register(): void {
  try {
    getServerEnv();
    logger.info("Server environment validated");
  } catch (error) {
    logger.error("Server environment validation failed", error);
    throw error;
  }
}
