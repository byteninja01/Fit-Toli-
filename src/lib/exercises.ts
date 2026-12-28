import rawExercises from '../data/exercises.json';
import type { Exercise } from './types';

export const EXERCISES: Exercise[] = rawExercises as Exercise[];

export const EXERCISE_MAP: Record<string, Exercise> = Object.fromEntries(
  EXERCISES.map((exercise) => [exercise.id, exercise]),
);

export function getExerciseById(id: string): Exercise | undefined {
  return EXERCISE_MAP[id];
}
