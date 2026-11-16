/**
 * Templates predefinidos de misiones. El coach elige uno y el sistema
 * resuelve los ejercicios por nombre a registros de la BD (globales o custom).
 */
export interface MissionTemplateExercise {
  exerciseName: string; // coincide exactamente con el seed de Exercise
  sets: number;
  reps?: number;
  durationSec?: number;
  restSec: number;
  notes?: string;
}

export interface MissionTemplate {
  key: string;
  name: string;
  description: string;
  type: "DAILY" | "WEEKLY" | "SPECIAL";
  xpReward: number;
  durationMinutes: number;
  icon: string;
  category: "TRAINING" | "TECHNIQUE" | "OTHER";
  exercises: MissionTemplateExercise[];
}

export const MISSION_TEMPLATES: MissionTemplate[] = [
  {
    key: "hiit-basico",
    name: "HIIT Básico",
    description: "Circuito de alta intensidad corto. 10 minutos.",
    type: "DAILY",
    xpReward: 20,
    durationMinutes: 10,
    icon: "🔥",
    category: "TRAINING",
    exercises: [
      { exerciseName: "Jumping Jacks", sets: 3, reps: 30, restSec: 30 },
      { exerciseName: "Burpees", sets: 3, reps: 10, restSec: 45 },
      { exerciseName: "Mountain climbers", sets: 3, reps: 20, restSec: 45 },
      { exerciseName: "Skipping alto", sets: 3, durationSec: 60, restSec: 30 },
    ],
  },
  {
    key: "fuerza-piernas",
    name: "Fuerza Piernas",
    description: "Trabajo de tren inferior sin equipo. 20 minutos.",
    type: "WEEKLY",
    xpReward: 30,
    durationMinutes: 20,
    icon: "🦵",
    category: "TRAINING",
    exercises: [
      { exerciseName: "Sentadilla profunda", sets: 3, reps: 15, restSec: 60 },
      { exerciseName: "Estocadas alternadas", sets: 3, reps: 20, restSec: 60 },
      { exerciseName: "Sentadilla búlgara", sets: 3, reps: 10, restSec: 60 },
      { exerciseName: "Puente de glúteos", sets: 3, reps: 15, restSec: 45 },
      { exerciseName: "Elevación de talones (pantorrillas)", sets: 4, reps: 20, restSec: 45 },
    ],
  },
  {
    key: "core",
    name: "Core Fuerte",
    description: "Circuito de abdomen y core. 8 minutos.",
    type: "DAILY",
    xpReward: 15,
    durationMinutes: 8,
    icon: "💪",
    category: "TRAINING",
    exercises: [
      { exerciseName: "Plancha frontal isométrica", sets: 3, durationSec: 30, restSec: 30 },
      { exerciseName: "Russian twists", sets: 3, reps: 20, restSec: 30 },
      { exerciseName: "Deadbug", sets: 3, reps: 16, restSec: 30 },
      { exerciseName: "Hollow body rock", sets: 3, durationSec: 30, restSec: 30 },
    ],
  },
  {
    key: "movilidad",
    name: "Movilidad y Flexibilidad",
    description: "Estiramientos guiados. Ideal post-entrenamiento. 10 minutos.",
    type: "DAILY",
    xpReward: 10,
    durationMinutes: 10,
    icon: "🧘",
    category: "OTHER",
    exercises: [
      { exerciseName: "Estiramiento de isquiotibiales sentado", sets: 2, durationSec: 40, restSec: 15 },
      { exerciseName: "Postura de la paloma (glúteos / caderas)", sets: 2, durationSec: 45, restSec: 15 },
      { exerciseName: "Puente / Arco gimnástico", sets: 3, durationSec: 20, restSec: 20 },
      { exerciseName: "Apertura de piernas (Spaccata / Split)", sets: 2, durationSec: 40, restSec: 15 },
      { exerciseName: "Dislocaciones de hombro con banda", sets: 3, reps: 15, restSec: 20 },
    ],
  },
];
