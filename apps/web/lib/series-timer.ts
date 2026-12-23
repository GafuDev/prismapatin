export interface SeriesExerciseRef {
  id: string;
  sets: number;
  restSec: number;
}

export interface SetTransitionResult {
  nextCompleted: Set<string>;
  markedDone: boolean;
  exerciseCompleted: boolean;
  missionCompleted: boolean;
  nextSet: { exerciseId: string; setIndex: number } | null;
  startRestSec: number | null;
}

/**
 * Calcula el nuevo estado de series completadas al alternar (exerciseId, setIndex),
 * determinando si el ejercicio o la misión terminaron y si corresponde iniciar timer de descanso.
 */
export function computeSetTransition(
  exercises: SeriesExerciseRef[],
  completed: Set<string>,
  exerciseId: string,
  setIndex: number
): SetTransitionResult {
  const nextCompleted = new Set(completed);
  const key = `${exerciseId}:${setIndex}`;
  const wasDone = nextCompleted.has(key);

  if (wasDone) {
    nextCompleted.delete(key);
    return {
      nextCompleted,
      markedDone: false,
      exerciseCompleted: false,
      missionCompleted: false,
      nextSet: null,
      startRestSec: null,
    };
  }

  nextCompleted.add(key);

  const ex = exercises.find((e) => e.id === exerciseId);
  const totalSeries = exercises.reduce((sum, e) => sum + e.sets, 0);
  const missionCompleted = totalSeries > 0 && nextCompleted.size === totalSeries;

  const exerciseCompleted = ex
    ? Array.from({ length: ex.sets }, (_, i) => i).every((i) =>
        nextCompleted.has(`${ex.id}:${i}`)
      )
    : false;

  let nextSet: { exerciseId: string; setIndex: number } | null = null;
  if (ex) {
    for (let i = setIndex + 1; i < ex.sets; i++) {
      if (!nextCompleted.has(`${ex.id}:${i}`)) {
        nextSet = { exerciseId: ex.id, setIndex: i };
        break;
      }
    }
    if (!nextSet) {
      for (const candidate of exercises) {
        for (let i = 0; i < candidate.sets; i++) {
          if (!nextCompleted.has(`${candidate.id}:${i}`)) {
            nextSet = { exerciseId: candidate.id, setIndex: i };
            break;
          }
        }
        if (nextSet) break;
      }
    }
  }

  const startRestSec =
    !missionCompleted && ex && ex.restSec > 0 ? ex.restSec : null;

  return {
    nextCompleted,
    markedDone: true,
    exerciseCompleted,
    missionCompleted,
    nextSet,
    startRestSec,
  };
}
