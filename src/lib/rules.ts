import type {
  EquipmentOption,
  Exercise,
  MovementPattern,
  PlanDay,
  PlanItem,
  UserPreferences,
  WorkoutPlan,
} from './types.ts';

/** Design limits from SRS FR-035 & Section 9.1 */
export const MIN_SETS = 1;
export const MAX_SETS = 4;
export const MIN_REPS = 1;
export const MAX_REPS = 20;

const WORK_SECONDS_PER_SET = 40;
const TRANSITION_SECONDS_PER_EXERCISE = 35;

/**
 * Pure helper: checks whether an exercise is feasible for the user's
 * environment and declared equipment. Bodyweight exercises are always allowed.
 */
export function isExerciseCompatible(
  exercise: Exercise,
  preferences: Pick<UserPreferences, 'environment' | 'equipment'>,
): boolean {
  if (!exercise.environments.includes(preferences.environment)) {
    return false;
  }
  const available = new Set<EquipmentOption>(['bodyweight', ...preferences.equipment]);
  return exercise.equipment.some((eq) => available.has(eq));
}

/**
 * Estimate session duration in rounded minutes from sets, work time, and rest.
 */
export function estimateSessionMinutes(
  items: PlanItem[],
  exerciseById: Record<string, Exercise>,
): number {
  let totalSeconds = 0;
  for (const item of items) {
    const restSeconds = exerciseById[item.exerciseId]?.restSeconds ?? 60;
    totalSeconds +=
      item.sets * WORK_SECONDS_PER_SET +
      Math.max(0, item.sets - 1) * restSeconds +
      TRANSITION_SECONDS_PER_EXERCISE;
  }
  return Math.max(1, Math.round(totalSeconds / 60));
}

/**
 * Validate user edits to sets and rep range (SRS FR-035).
 * Returns null when valid, or a clear user-facing error message.
 */
export function validatePlanItemEdit(edit: {
  sets: number;
  repMin: number;
  repMax: number;
}): string | null {
  if (!Number.isInteger(edit.sets) || edit.sets < MIN_SETS || edit.sets > MAX_SETS) {
    return `Sets must be a whole number between ${MIN_SETS} and ${MAX_SETS}.`;
  }
  if (!Number.isInteger(edit.repMin) || edit.repMin < MIN_REPS || edit.repMin > MAX_REPS) {
    return `Minimum reps must be between ${MIN_REPS} and ${MAX_REPS}.`;
  }
  if (!Number.isInteger(edit.repMax) || edit.repMax < MIN_REPS || edit.repMax > MAX_REPS) {
    return `Maximum reps must be between ${MIN_REPS} and ${MAX_REPS}.`;
  }
  if (edit.repMin > edit.repMax) {
    return 'Minimum reps cannot be higher than maximum reps.';
  }
  return null;
}

/**
 * FR-034 & FR-100: Find compatible replacement exercises matching the exact
 * same movement pattern and user's environment/equipment.
 */
export function getSwapAlternatives(
  exerciseId: string,
  preferences: Pick<UserPreferences, 'environment' | 'equipment'>,
  catalogue: Exercise[],
): Exercise[] {
  const current = catalogue.find((ex) => ex.id === exerciseId);
  if (!current) return [];

  return catalogue.filter(
    (ex) =>
      ex.id !== current.id &&
      ex.movementPattern === current.movementPattern &&
      isExerciseCompatible(ex, preferences),
  );
}

function getRepRange(
  goal: UserPreferences['goal'],
  pattern: MovementPattern,
  experience: UserPreferences['experience'],
): { repMin: number; repMax: number } {
  if (pattern === 'walking' || pattern === 'mobility') {
    return { repMin: 1, repMax: 2 };
  }
  if (pattern === 'core') {
    return experience === 'never' ? { repMin: 6, repMax: 10 } : { repMin: 8, repMax: 12 };
  }
  if (goal === 'strength') {
    return experience === 'never' ? { repMin: 6, repMax: 10 } : { repMin: 5, repMax: 8 };
  }
  if (goal === 'stay_active' || goal === 'build_routine') {
    return { repMin: 8, repMax: 12 };
  }
  return { repMin: 8, repMax: 12 };
}

function getDayBlueprints(
  daysPerWeek: UserPreferences['daysPerWeek'],
  goal: UserPreferences['goal'],
): Array<{ title: string; patterns: MovementPattern[] }> {
  const baseA: MovementPattern[] = ['squat', 'push', 'pull', 'core', 'mobility'];
  const baseB: MovementPattern[] = ['hinge', 'push', 'pull', 'squat', 'walking'];
  const baseC: MovementPattern[] = ['squat', 'hinge', 'pull', 'carry', 'core', 'mobility'];
  const baseD: MovementPattern[] = ['walking', 'mobility', 'core', 'push', 'pull'];

  if (goal === 'stay_active') {
    const active: Array<{ title: string; patterns: MovementPattern[] }> = [
      { title: 'Full-Body Flow A', patterns: ['squat', 'push', 'pull', 'walking', 'mobility'] },
      { title: 'Full-Body Flow B', patterns: ['hinge', 'core', 'pull', 'walking', 'mobility'] },
      { title: 'Easy Movement Day', patterns: ['walking', 'mobility', 'core', 'squat'] },
      { title: 'Light Full-Body C', patterns: ['squat', 'push', 'hinge', 'walking'] },
    ];
    return active.slice(0, daysPerWeek);
  }

  const standard: Array<{ title: string; patterns: MovementPattern[] }> = [
    { title: 'Full Body A', patterns: baseA },
    { title: 'Full Body B', patterns: baseB },
    { title: 'Full Body C', patterns: baseC },
    { title: 'Active Move & Reset', patterns: baseD },
  ];
  return standard.slice(0, daysPerWeek);
}

function chooseExerciseForPattern(
  pattern: MovementPattern,
  compatible: Exercise[],
  preferences: UserPreferences,
  variantIndex: number,
  usedIds: Set<string>,
): Exercise | undefined {
  const pool = compatible
    .filter((ex) => ex.movementPattern === pattern)
    .sort((a, b) => {
      // Prefer exercises using the user's selected non-bodyweight equipment
      const aWeighted = a.equipment.some((eq) => eq !== 'bodyweight') ? 1 : 0;
      const bWeighted = b.equipment.some((eq) => eq !== 'bodyweight') ? 1 : 0;
      if (aWeighted !== bWeighted) return bWeighted - aWeighted;
      // Beginners default to beginner-level movements first
      if (preferences.experience === 'never' && a.level !== b.level) {
        return a.level === 'beginner' ? -1 : 1;
      }
      return a.id.localeCompare(b.id);
    });

  if (pool.length === 0) return undefined;

  const unused = pool.filter((ex) => !usedIds.has(ex.id));
  const targetPool = unused.length > 0 ? unused : pool;
  return targetPool[variantIndex % targetPool.length];
}

function getBudgetTargets(durationMinutes: UserPreferences['durationMinutes']): {
  maxExercises: number;
  baseSets: number;
} {
  if (durationMinutes === 10) return { maxExercises: 3, baseSets: 2 };
  if (durationMinutes === 20) return { maxExercises: 4, baseSets: 2 };
  if (durationMinutes === 30) return { maxExercises: 5, baseSets: 3 };
  return { maxExercises: 6, baseSets: 3 };
}

function buildReason(preferences: UserPreferences): string {
  const envLabel = preferences.environment === 'home' ? 'home' : 'gym';
  return `Standard ${preferences.daysPerWeek}-day ${envLabel} plan matched to ${preferences.durationMinutes} min sessions and your equipment.`;
}

/**
 * FR-030 to FR-033, FR-133: Pure, deterministic rules-based weekly plan generator.
 * Always produces a valid plan with zero network or AI dependency.
 */
export function generateRulesPlan(
  preferences: UserPreferences,
  catalogue: Exercise[],
  options?: { version?: number; id?: string; createdAt?: string },
): WorkoutPlan {
  const compatible = catalogue.filter((ex) => isExerciseCompatible(ex, preferences));
  const exerciseById: Record<string, Exercise> = Object.fromEntries(
    catalogue.map((ex) => [ex.id, ex]),
  );

  const { maxExercises, baseSets } = getBudgetTargets(preferences.durationMinutes);
  const adjustedBaseSets =
    preferences.experience === 'some' && preferences.durationMinutes >= 30
      ? Math.min(MAX_SETS, baseSets + (preferences.goal === 'strength' ? 1 : 0))
      : baseSets;

  const blueprints = getDayBlueprints(preferences.daysPerWeek, preferences.goal);
  const days: PlanDay[] = [];

  for (let i = 0; i < blueprints.length; i += 1) {
    const blueprint = blueprints[i];
    if (!blueprint) continue;

    const usedIds = new Set<string>();
    const items: PlanItem[] = [];

    for (const pattern of blueprint.patterns) {
      if (items.length >= maxExercises) break;

      const selected = chooseExerciseForPattern(
        pattern,
        compatible,
        preferences,
        i,
        usedIds,
      );
      if (!selected) continue;

      usedIds.add(selected.id);
      const { repMin, repMax } = getRepRange(
        preferences.goal,
        selected.movementPattern,
        preferences.experience,
      );
      const sets =
        selected.movementPattern === 'walking' || selected.movementPattern === 'mobility'
          ? Math.min(2, adjustedBaseSets)
          : adjustedBaseSets;

      items.push({
        exerciseId: selected.id,
        sets: Math.min(MAX_SETS, Math.max(MIN_SETS, sets)),
        repMin: Math.min(MAX_REPS, Math.max(MIN_REPS, repMin)),
        repMax: Math.min(MAX_REPS, Math.max(repMin, repMax)),
      });
    }

    // Trim sets or trailing exercises until estimated duration fits budget
    while (
      items.length > 1 &&
      estimateSessionMinutes(items, exerciseById) > preferences.durationMinutes
    ) {
      const lastItem = items[items.length - 1];
      if (lastItem && lastItem.sets > MIN_SETS) {
        lastItem.sets -= 1;
      } else {
        items.pop();
      }
    }

    days.push({
      dayNumber: i + 1,
      title: blueprint.title,
      estimatedMinutes: estimateSessionMinutes(items, exerciseById),
      items,
    });
  }

  return {
    id: options?.id ?? `rules-v${options?.version ?? 1}-${preferences.daysPerWeek}d-${preferences.durationMinutes}m-${preferences.environment}`,
    version: options?.version ?? 1,
    source: 'rules',
    reason: buildReason(preferences),
    days,
    createdAt: options?.createdAt ?? new Date().toISOString(),
    acceptedAt: null,
  };
}
