import { z } from "zod";

export const exerciseInputSchema = z
  .object({
    name: z.string().min(2).max(80),
    category: z.enum(["FUERZA", "CARDIO", "HIIT", "FLEXIBILIDAD", "PF"]),
    muscleGroup: z.enum([
      "UPPER_BODY",
      "LOWER_BODY",
      "CORE",
      "FULL_BODY",
      "CARDIO",
      "FLEXIBILITY",
    ]),
    equipment: z.enum([
      "NONE",
      "ELASTIC_BAND",
      "KETTLEBELL",
      "DUMBBELL",
      "MAT",
      "CHAIR",
    ]),
    defaultSets: z.coerce.number().int().min(1).max(20),
    defaultReps: z.coerce.number().int().min(1).max(500).optional(),
    defaultDurationSec: z.coerce.number().int().min(5).max(3600).optional(),
    defaultRestSec: z.coerce.number().int().min(0).max(600),
    description: z.string().max(300).optional(),
  })
  .refine((d) => Boolean(d.defaultReps) !== Boolean(d.defaultDurationSec), {
    message: "Un ejercicio debe ser por repeticiones o por duración, no ambos.",
  });

export type ExerciseInput = z.infer<typeof exerciseInputSchema>;
