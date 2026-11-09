"use server";

import { z } from "zod";
import { logger } from "@repo/logger";
import { withActionLogging } from "../../lib/action-logger";

const NewsletterSchema = z.object({
  email: z.string().email("Email inválido")
});

export type NewsletterState = {
  success?: boolean;
  error?: string;
};

export const subscribeNewsletter = withActionLogging(
  "subscribeNewsletter",
  async (prevState: NewsletterState, formData: FormData): Promise<NewsletterState> => {
    try {
      const email = formData.get("email");
      const validated = NewsletterSchema.safeParse({ email });

      if (!validated.success) {
        return { error: validated.error.issues[0]?.message || "Email inválido" };
      }

      logger.info("Suscripción newsletter", { email: validated.data.email });

      // Simulación
      await new Promise((resolve) => setTimeout(resolve, 800));

      return { success: true };
    } catch (error) {
      logger.error("Error en subscribeNewsletter", { error });
      return { error: "Error al suscribirse." };
    }
  }
);
