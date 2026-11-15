export type MuscleGroup =
  | "UPPER_BODY"
  | "LOWER_BODY"
  | "CORE"
  | "FULL_BODY"
  | "CARDIO"
  | "FLEXIBILITY";

export type EquipmentType =
  | "NONE"
  | "ELASTIC_BAND"
  | "KETTLEBELL"
  | "DUMBBELL"
  | "MAT"
  | "CHAIR";

export type ExerciseCategory = "FUERZA" | "CARDIO" | "HIIT" | "FLEXIBILIDAD" | "PF";

export interface ExerciseData {
  id: string;
  tenantId: string | null;
  name: string;
  category: string;
  muscleGroup: MuscleGroup;
  equipment: EquipmentType;
  defaultSets: number;
  defaultReps: number | null;
  defaultDurationSec: number | null;
  defaultRestSec: number;
  description: string | null;
  isActive: boolean;
}

export const MUSCLE_LABELS: Record<MuscleGroup, string> = {
  UPPER_BODY: "Tren superior",
  LOWER_BODY: "Tren inferior",
  CORE: "Core",
  FULL_BODY: "Cuerpo completo",
  CARDIO: "Cardio",
  FLEXIBILITY: "Flexibilidad",
};

export const EQUIPMENT_LABELS: Record<EquipmentType, string> = {
  NONE: "Sin equipo",
  ELASTIC_BAND: "Banda elástica",
  KETTLEBELL: "Kettlebell",
  DUMBBELL: "Mancuerna",
  MAT: "Mat / colchoneta",
  CHAIR: "Silla",
};
