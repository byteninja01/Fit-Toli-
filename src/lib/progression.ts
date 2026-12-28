import { MAX_REPS, MIN_SETS } from './rules.ts';
import type {
  CompletedSessionRecord,
  EffortOption,
  Exercise,
  PlanItem,
  ProgressionSuggestion,
  SessionMode,
} from './types.ts';

/**
 * FR-046 & FR-051: Adjust planned items when the user picks Tired (fewer sets)
 * or starts the 10-minute version. Pure and deterministic.
 */
export function adaptItemsForSessionMode(
  items: PlanItem[],
  mode: SessionMode,
): PlanItem[] {
  if (mode === 'short_10m') {
    return items.slice(0, 3).map((item) => ({
      ...item,
      sets: Math.max(MIN_SETS, Math.min(2, item.sets)),
    }));
  }
  if (mode === 'reduced_sets') {
    return items.map((item) => ({
      ...item,
      sets: Math.max(MIN_SETS, item.sets - 1),
    }));
  }
  return items.map((item) => ({ ...item }));
}

/**
 * SRS Section 9.2: Generate optional, explainable progression suggestions.
 * - Never auto-applied; user must explicitly accept or dismiss.
 * - If all planned sets hit repMax and effort is Easy or OK: suggest +1/+2 reps
 *   (or a small weight bump if already at repMax = 20).
 * - If effort is Hard twice running: suggest hold or ease back.
 * - Extra unplanned sets never trigger volume increases.
 */
export function computeProgressionSuggestions(params: {
  latestSession: CompletedSessionRecord;
  previousSessions: CompletedSessionRecord[];
  planItems: PlanItem[];
  exerciseById: Record<string, Exercise>;
  effort: EffortOption | null;
}): ProgressionSuggestion[] {
  const { latestSession, previousSessions, planItems, exerciseById, effort } = params;
  if (!effort) return [];

  const suggestions: ProgressionSuggestion[] = [];
  const prevEffort = previousSessions[0]?.effort ?? null;

  // Rule: Two consecutive Hard sessions -> suggest holding steady (no jump)
  if (effort === 'hard' && prevEffort === 'hard') {
    const firstItem = planItems[0];
    if (firstItem) {
      const ex = exerciseById[firstItem.exerciseId];
      suggestions.push({
        id: `hold:${latestSession.id}:${firstItem.exerciseId}`,
        exerciseId: firstItem.exerciseId,
        exerciseName: ex?.name ?? firstItem.exerciseId,
        kind: 'hold',
        message:
          'Your last two sessions felt Hard. Consider holding your current reps and sets next time — steady beats rushing.',
        createdAt: new Date().toISOString(),
      });
    }
    return suggestions;
  }

  if (effort !== 'easy' && effort !== 'ok') {
    return suggestions;
  }

  // Only inspect planned sets from the latest session
  for (const item of planItems) {
    const ex = exerciseById[item.exerciseId];
    if (!ex || ex.movementPattern === 'walking' || ex.movementPattern === 'mobility') {
      continue;
    }

    const plannedLogs = latestSession.loggedSets.filter(
      (log) => log.exerciseId === item.exerciseId && log.planned && log.completed,
    );

    if (plannedLogs.length < item.sets) continue;

    const hitTopOfRange = plannedLogs.every((log) => log.reps >= item.repMax);
    if (!hitTopOfRange) continue;

    if (item.repMax < MAX_REPS) {
      const bump = effort === 'easy' ? 2 : 1;
      const nextRepMax = Math.min(MAX_REPS, item.repMax + bump);
      const nextRepMin = Math.min(nextRepMax, item.repMin + 1);
      suggestions.push({
        id: `reps:${latestSession.id}:${item.exerciseId}`,
        exerciseId: item.exerciseId,
        exerciseName: ex.name,
        kind: 'add_reps',
        message: `You hit ${item.repMax} reps on all planned sets (${effort}). Ready to try ${nextRepMin}–${nextRepMax} reps next time?`,
        proposedRepMin: nextRepMin,
        proposedRepMax: nextRepMax,
        createdAt: new Date().toISOString(),
      });
    } else {
      suggestions.push({
        id: `load:${latestSession.id}:${item.exerciseId}`,
        exerciseId: item.exerciseId,
        exerciseName: ex.name,
        kind: 'add_load',
        message: `You reached ${MAX_REPS} reps across all planned sets (${effort}). You could try a tiny weight increase next time while keeping sets the same.`,
        createdAt: new Date().toISOString(),
      });
    }
  }

  return suggestions;
}
