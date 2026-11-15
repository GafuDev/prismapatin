import type { MuscleGroup, EquipmentType } from "../types";

export interface SeedExercise {
  name: string;
  category: "FUERZA" | "CARDIO" | "HIIT" | "FLEXIBILIDAD" | "PF";
  muscleGroup: MuscleGroup;
  equipment: EquipmentType;
  defaultSets: number;
  defaultReps?: number;
  defaultDurationSec?: number;
  defaultRestSec: number;
  description?: string;
}

export const EXERCISE_SEED: SeedExercise[] = [
  // ── Tren Inferior (Fuerza / PF) ──
  {
    name: "Sentadilla profunda",
    category: "FUERZA", muscleGroup: "LOWER_BODY", equipment: "NONE",
    defaultSets: 3, defaultReps: 15, defaultRestSec: 60,
    description: "Flexión de cadera y rodillas manteniendo el torso erguido.",
  },
  {
    name: "Estocadas alternadas",
    category: "FUERZA", muscleGroup: "LOWER_BODY", equipment: "NONE",
    defaultSets: 3, defaultReps: 20, defaultRestSec: 60,
    description: "Paso largo hacia adelante manteniendo ángulo de 90° en rodillas.",
  },
  {
    name: "Sentadilla búlgara",
    category: "FUERZA", muscleGroup: "LOWER_BODY", equipment: "CHAIR",
    defaultSets: 3, defaultReps: 10, defaultRestSec: 60,
    description: "Pie trasero apoyado en silla o banco, descenso controlado.",
  },
  {
    name: "Elevación de talones (pantorrillas)",
    category: "FUERZA", muscleGroup: "LOWER_BODY", equipment: "NONE",
    defaultSets: 4, defaultReps: 20, defaultRestSec: 45,
    description: "Elevación sobre metatarsos para fuerza de tobillo en saltos.",
  },
  {
    name: "Salto vertical con caída controlada",
    category: "PF", muscleGroup: "LOWER_BODY", equipment: "NONE",
    defaultSets: 4, defaultReps: 8, defaultRestSec: 60,
    description: "Impulso máximo y aterrizaje suave en flexión para patinaje.",
  },
  {
    name: "Sentadilla isométrica en pared",
    category: "FUERZA", muscleGroup: "LOWER_BODY", equipment: "NONE",
    defaultSets: 3, defaultDurationSec: 45, defaultRestSec: 60,
    description: "Espalda apoyada en pared formando ángulo de 90 grados.",
  },
  {
    name: "Caída en un pie (landing drill)",
    category: "PF", muscleGroup: "LOWER_BODY", equipment: "NONE",
    defaultSets: 3, defaultReps: 10, defaultRestSec: 45,
    description: "Simulación de aterrizaje de salto sobre filo exterior.",
  },
  {
    name: "Puente de glúteos",
    category: "FUERZA", muscleGroup: "LOWER_BODY", equipment: "MAT",
    defaultSets: 3, defaultReps: 15, defaultRestSec: 45,
    description: "Elevación de pelvis contrayendo glúteos en la cúspide.",
  },

  // ── Tren Superior (Fuerza) ──
  {
    name: "Flexiones de brazos",
    category: "FUERZA", muscleGroup: "UPPER_BODY", equipment: "MAT",
    defaultSets: 3, defaultReps: 10, defaultRestSec: 60,
    description: "Empuje de pecho y tríceps manteniendo el core rígido.",
  },
  {
    name: "Fondos en silla",
    category: "FUERZA", muscleGroup: "UPPER_BODY", equipment: "CHAIR",
    defaultSets: 3, defaultReps: 12, defaultRestSec: 45,
    description: "Flexión de codos descendiendo el torso cerca de la silla.",
  },
  {
    name: "Tirones con banda elástica",
    category: "FUERZA", muscleGroup: "UPPER_BODY", equipment: "ELASTIC_BAND",
    defaultSets: 3, defaultReps: 15, defaultRestSec: 45,
    description: "Tracción hacia el pecho activando dorsales y romboides.",
  },
  {
    name: "Plancha alta con toques de hombro",
    category: "FUERZA", muscleGroup: "UPPER_BODY", equipment: "MAT",
    defaultSets: 3, defaultReps: 20, defaultRestSec: 45,
    description: "En posición de plancha alta, tocar hombro opuesto alternadamente.",
  },
  {
    name: "Vuelos laterales con mancuernas",
    category: "FUERZA", muscleGroup: "UPPER_BODY", equipment: "DUMBBELL",
    defaultSets: 3, defaultReps: 12, defaultRestSec: 45,
    description: "Abducción de hombros para postura y estética de brazos.",
  },

  // ── Core / Zona Media ──
  {
    name: "Plancha frontal isométrica",
    category: "FUERZA", muscleGroup: "CORE", equipment: "MAT",
    defaultSets: 3, defaultDurationSec: 45, defaultRestSec: 45,
    description: "Apoyo en antebrazos manteniendo alineación neutra.",
  },
  {
    name: "Plancha lateral",
    category: "FUERZA", muscleGroup: "CORE", equipment: "MAT",
    defaultSets: 3, defaultDurationSec: 30, defaultRestSec: 45,
    description: "Estabilidad en antebrazo lateral para oblicuos y cadera.",
  },
  {
    name: "Hollow body rock",
    category: "PF", muscleGroup: "CORE", equipment: "MAT",
    defaultSets: 3, defaultDurationSec: 30, defaultRestSec: 45,
    description: "Postura de barca hueca gimnástica esencial para giros y trompos.",
  },
  {
    name: "Russian twists",
    category: "FUERZA", muscleGroup: "CORE", equipment: "MAT",
    defaultSets: 3, defaultReps: 20, defaultRestSec: 45,
    description: "Rotaciones de torso para aceleración de rotación en el aire.",
  },
  {
    name: "Deadbug",
    category: "FUERZA", muscleGroup: "CORE", equipment: "MAT",
    defaultSets: 3, defaultReps: 16, defaultRestSec: 45,
    description: "Coordinación cruzada manteniendo la zona lumbar pegada al suelo.",
  },
  {
    name: "Bird-Dog",
    category: "FUERZA", muscleGroup: "CORE", equipment: "MAT",
    defaultSets: 3, defaultReps: 16, defaultRestSec: 45,
    description: "Extensión simultánea de brazo y pierna opuesta en cuadrupedia.",
  },

  // ── Cardio & HIIT ──
  {
    name: "Jumping Jacks",
    category: "CARDIO", muscleGroup: "CARDIO", equipment: "NONE",
    defaultSets: 3, defaultDurationSec: 45, defaultRestSec: 30,
    description: "Saltos en tijera abriendo y cerrando brazos y piernas.",
  },
  {
    name: "Skipping alto",
    category: "CARDIO", muscleGroup: "CARDIO", equipment: "NONE",
    defaultSets: 4, defaultDurationSec: 30, defaultRestSec: 30,
    description: "Carrera en el lugar elevando rodillas a la altura de la cadera.",
  },
  {
    name: "Burpees",
    category: "HIIT", muscleGroup: "FULL_BODY", equipment: "NONE",
    defaultSets: 3, defaultReps: 10, defaultRestSec: 60,
    description: "Flexión de pecho, salto de pies al pecho y salto vertical.",
  },
  {
    name: "Mountain climbers",
    category: "HIIT", muscleGroup: "CORE", equipment: "MAT",
    defaultSets: 3, defaultDurationSec: 30, defaultRestSec: 45,
    description: "En plancha alta, llevar rodillas hacia el pecho rápidamente.",
  },
  {
    name: "Patinadores laterales (skater jumps)",
    category: "HIIT", muscleGroup: "LOWER_BODY", equipment: "NONE",
    defaultSets: 4, defaultReps: 20, defaultRestSec: 45,
    description: "Saltos laterales de un pie al otro imitando el paso de patinaje.",
  },

  // ── Preparación Física Específica (PF) ──
  {
    name: "Rotación 180° en suelo",
    category: "PF", muscleGroup: "FULL_BODY", equipment: "NONE",
    defaultSets: 4, defaultReps: 8, defaultRestSec: 45,
    description: "Salto con media vuelta y recepción equilibrada sin tambaleo.",
  },
  {
    name: "Rotación 360° con bloqueo",
    category: "PF", muscleGroup: "FULL_BODY", equipment: "NONE",
    defaultSets: 4, defaultReps: 6, defaultRestSec: 60,
    description: "Salto con giro completo cerrando brazos y abriendo en aterrizaje.",
  },
  {
    name: "Posición de carrito isométrica",
    category: "PF", muscleGroup: "LOWER_BODY", equipment: "NONE",
    defaultSets: 3, defaultDurationSec: 30, defaultRestSec: 45,
    description: "Flexión profunda en una o dos piernas simulando carrito en pista.",
  },
  {
    name: "Balanza / Paloma en suelo (espiral)",
    category: "PF", muscleGroup: "FULL_BODY", equipment: "NONE",
    defaultSets: 3, defaultDurationSec: 30, defaultRestSec: 45,
    description: "Equilibrio en un pie con pierna libre y torso paralelos al suelo.",
  },

  // ── Flexibilidad ──
  {
    name: "Estiramiento de isquiotibiales sentado",
    category: "FLEXIBILIDAD", muscleGroup: "FLEXIBILITY", equipment: "MAT",
    defaultSets: 3, defaultDurationSec: 40, defaultRestSec: 30,
    description: "Flexión anterior hacia la punta de los pies manteniendo espalda larga.",
  },
  {
    name: "Postura de la paloma (glúteos / caderas)",
    category: "FLEXIBILIDAD", muscleGroup: "FLEXIBILITY", equipment: "MAT",
    defaultSets: 2, defaultDurationSec: 45, defaultRestSec: 30,
    description: "Apertura profunda de caderas para facilitar rotación externa.",
  },
  {
    name: "Puente / Arco gimnástico",
    category: "FLEXIBILIDAD", muscleGroup: "FLEXIBILITY", equipment: "MAT",
    defaultSets: 3, defaultDurationSec: 20, defaultRestSec: 45,
    description: "Extensión torácica y lumbar para posturas artísticas (Biellmann).",
  },
  {
    name: "Apertura de piernas (Spaccata / Split)",
    category: "FLEXIBILIDAD", muscleGroup: "FLEXIBILITY", equipment: "MAT",
    defaultSets: 3, defaultDurationSec: 40, defaultRestSec: 30,
    description: "Apertura frontal y lateral progresiva con apoyo de manos.",
  },
  {
    name: "Dislocaciones de hombro con banda",
    category: "FLEXIBILIDAD", muscleGroup: "FLEXIBILITY", equipment: "ELASTIC_BAND",
    defaultSets: 3, defaultReps: 15, defaultRestSec: 30,
    description: "Circunducción de brazos con banda para movilidad escapular.",
  },
];
