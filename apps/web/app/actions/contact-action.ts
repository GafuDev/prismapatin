"use server";

import { z } from "zod";
import { logger } from "@repo/logger";
import { withActionLogging } from "../../lib/action-logger";

const ContactSchema = z.object({
  name: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
  email: z.string().email("Email inválido"),
  message: z.string().min(10, "El mensaje debe tener al menos 10 caracteres")
});

export type ContactState = {
  success?: boolean;
  errors?: {
    name?: string[];
    email?: string[];
    message?: string[];
    form?: string[];
  };
};

export const submitContact = withActionLogging(
  "submitContact",
  async (prevState: ContactState, formData: FormData): Promise<ContactState> => {
    try {
      const validatedFields = ContactSchema.safeParse({
        name: formData.get("name"),
        email: formData.get("email"),
        message: formData.get("message")
      });

      if (!validatedFields.success) {
        return {
          errors: validatedFields.error.flatten().fieldErrors
        };
      }

      // Aquí iría la lógica de envío de email o guardado en DB
      logger.info("Contacto recibido", {
        email: validatedFields.data.email,
        name: validatedFields.data.name
      });

      // Simulación de retraso
      await new Promise((resolve) => setTimeout(resolve, 1000));

      return { success: true };
    } catch (error) {
      logger.error("Error en submitContact", { error });
      return {
        errors: {
          form: ["Ocurrió un error inesperado. Por favor, intenta de nuevo."]
        }
      };
    }
  }
);
