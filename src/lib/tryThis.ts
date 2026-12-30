import { EXERCISES } from './exercises';
import { isExerciseCompatible } from './rules';
import type { Exercise, UserPreferences, WorkoutPlan } from './types';

const DISMISSED_KEY = 'fittoli:v1:try_this_dismissed';

export interface TryThisSuggestion {
  exercise: Exercise;
  why: string;
}

function getTodayKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export function isTryThisDismissedToday(): boolean {
  try {
    return window.localStorage.getItem(DISMISSED_KEY) === getTodayKey();
  } catch {
    return false;
  }
}

export function dismissTryThisToday(): void {
  try {
    window.localStorage.setItem(DISMISSED_KEY, getTodayKey());
  } catch {
    // Ignore storage quota issues.
  }
}

/**
 * FR-024, FR-101, FR-102: Pick one optional curated variation matching the
 * user's environment/equipment that isn't already in their active plan.
 * Includes a plain-language "why" without guaranteeing physical results.
 */
export function pickTryThisToday(
  preferences: UserPreferences | null,
  activePlan: WorkoutPlan | null,
): TryThisSuggestion | null {
  if (!preferences) return null;

  const usedIds = new Set<string>();
  activePlan?.days.forEach((day) => {
    day.items.forEach((item) => usedIds.add(item.exerciseId));
  });

  const compatible = EXERCISES.filter(
    (ex) => isExerciseCompatible(ex, preferences) && !usedIds.has(ex.id),
  );
  const pool =
    compatible.length > 0
      ? compatible
      : EXERCISES.filter((ex) => isExerciseCompatible(ex, preferences));
  if (pool.length === 0) return null;

  // Deterministic daily rotation
  const daySeed = new Date().getDate();
  const chosen = pool[daySeed % pool.length]!;

  const whyByPattern: Record<string, string> = {
    mobility: 'A gentle mobility option to help you loosen up between strength sessions.',
    walking: 'An easy low-impact way to add movement on a lighter day.',
    core: 'Supports steady posture and core control using the equipment you already have.',
    squat: 'A fresh lower-body variation that matches your current environment.',
    hinge: 'Balances your plan with a different posterior-chain movement pattern.',
    push: 'Offers a comfortable upper-body pushing alternative for variety.',
    pull: 'Complements pushing work to keep your routine well-rounded.',
    carry: 'Simple grip and stability practice you can drop into any short day.',
  };

  return {
    exercise: chosen,
    why:
      whyByPattern[chosen.movementPattern] ??
      'Matches your selected environment and adds gentle variety without changing your accepted plan.',
  };
}
