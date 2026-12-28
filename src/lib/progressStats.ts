import type { CompletedSessionRecord, Exercise } from './types.ts';

export interface PersonalBest {
  exerciseId: string;
  exerciseName: string;
  weight: number | null;
  reps: number;
  achievedAt: string;
  /** Plain-language explanation of which record was set (FR-081). */
  reason: string;
}

export interface FavouriteExercise {
  exerciseId: string;
  exerciseName: string;
  count: number;
}

export interface MilestoneBadge {
  id: string;
  title: string;
  rule: string;
  earned: boolean;
  progressLabel: string;
}

export interface WeeklyBarPoint {
  weekStartIso: string;
  label: string;
  sessions: number;
  target: number;
}

export interface StrengthPoint {
  dateLabel: string;
  topReps: number;
  topWeight: number;
}

export interface RecapSummary {
  period: 'week' | 'month';
  label: string;
  sessions: number;
  plannedSets: number;
  totalMinutes: number;
  prsSet: number;
}

export interface StreakSummary {
  currentRun: number;
  longestRun: number;
  note: string;
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * Local week starts on Monday 00:00:00.000 (FR-090).
 * Always accepts an injectable Date so tests are deterministic.
 */
export function getLocalMondayStart(date: Date = new Date()): Date {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = d.getDay(); // 0 = Sun, 1 = Mon, ...
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

function getLocalDayKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function sortSessionsChronologically(
  sessions: CompletedSessionRecord[],
): CompletedSessionRecord[] {
  return [...sessions].sort(
    (a, b) => new Date(a.endedAt).getTime() - new Date(b.endedAt).getTime(),
  );
}

/**
 * Days elapsed since the most recent completed session (null if none logged).
 */
export function getDaysSinceLastSession(
  sessions: CompletedSessionRecord[],
  now: Date = new Date(),
): number | null {
  if (sessions.length === 0) return null;
  const latest = sessions.reduce((best, s) =>
    new Date(s.endedAt).getTime() > new Date(best.endedAt).getTime() ? s : best,
  );
  const startOfNow = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const latestDate = new Date(latest.endedAt);
  const startOfLatest = new Date(
    latestDate.getFullYear(),
    latestDate.getMonth(),
    latestDate.getDate(),
  ).getTime();
  return Math.max(0, Math.floor((startOfNow - startOfLatest) / MS_PER_DAY));
}

/**
 * FR-092: Show supportive welcome-back state after 4+ inactive days.
 */
export function shouldShowWelcomeBack(
  sessions: CompletedSessionRecord[],
  now: Date = new Date(),
  thresholdDays = 4,
): boolean {
  const gap = getDaysSinceLastSession(sessions, now);
  return gap !== null && gap >= thresholdDays;
}

/**
 * FR-093: Suggest the next open day after a missed session without doubling volume.
 */
export function getRescheduledNextOpenDay(
  sessions: CompletedSessionRecord[],
  now: Date = new Date(),
): { label: string; isoDate: string } {
  const completedKeys = new Set(
    sessions.map((s) => getLocalDayKey(new Date(s.endedAt))),
  );
  const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  for (let offset = 0; offset < 7; offset += 1) {
    const candidate = new Date(cursor);
    candidate.setDate(cursor.getDate() + offset);
    const key = getLocalDayKey(candidate);
    if (!completedKeys.has(key)) {
      const label =
        offset === 0
          ? 'Today'
          : offset === 1
            ? 'Tomorrow'
            : candidate.toLocaleDateString(undefined, { weekday: 'long' });
      return { label, isoDate: key };
    }
  }
  const fallback = new Date(cursor);
  fallback.setDate(cursor.getDate() + 1);
  return {
    label: fallback.toLocaleDateString(undefined, { weekday: 'long' }),
    isoDate: getLocalDayKey(fallback),
  };
}

/**
 * FR-080 & FR-090: Count completed weeks (never decreases).
 * A week counts when sessions in that local Mon–Sun week meet `weeklyTarget`.
 */
export function computeWeeksCompleted(
  sessions: CompletedSessionRecord[],
  weeklyTarget: number,
): number {
  const safeTarget = Math.max(1, weeklyTarget);
  const counts = new Map<string, number>();

  for (const s of sessions) {
    const weekKey = getLocalDayKey(getLocalMondayStart(new Date(s.endedAt)));
    counts.set(weekKey, (counts.get(weekKey) ?? 0) + 1);
  }

  let completed = 0;
  for (const count of counts.values()) {
    if (count >= safeTarget) completed += 1;
  }
  return completed;
}

/**
 * FR-095: Optional planned-day streak.
 * - Rest days never break the run.
 * - Weekly cadence allows spacing sessions across the Mon–Sun week.
 * - If an entire planned week is missed, currentRun restarts while longestRun stays intact.
 */
export function computePlannedDayStreak(
  sessions: CompletedSessionRecord[],
  plannedDaysPerWeek: number,
  now: Date = new Date(),
): StreakSummary {
  if (sessions.length === 0) {
    return {
      currentRun: 0,
      longestRun: 0,
      note: 'Complete your first session to start your run.',
    };
  }

  const ordered = sortSessionsChronologically(sessions);
  const allowedGapDays = plannedDaysPerWeek >= 4 ? 3 : plannedDaysPerWeek === 3 ? 4 : 5;

  let longestRun = 1;
  let running = 1;

  for (let i = 1; i < ordered.length; i += 1) {
    const prevDate = new Date(ordered[i - 1]!.endedAt);
    const currDate = new Date(ordered[i]!.endedAt);
    const prevDay = new Date(prevDate.getFullYear(), prevDate.getMonth(), prevDate.getDate()).getTime();
    const currDay = new Date(currDate.getFullYear(), currDate.getMonth(), currDate.getDate()).getTime();
    const gapDays = Math.floor((currDay - prevDay) / MS_PER_DAY);

    if (gapDays === 0) {
      // Same day second session doesn't break or inflate planned-day run
      continue;
    }

    if (gapDays <= allowedGapDays) {
      running += 1;
      if (running > longestRun) longestRun = running;
    } else {
      running = 1;
    }
  }

  const daysSinceLast = getDaysSinceLastSession(sessions, now) ?? 0;
  const currentRun = daysSinceLast <= allowedGapDays ? running : 0;

  const note =
    currentRun > 0
      ? 'Rest days never break your run.'
      : 'Your longest run and all earned progress stay saved.';

  return { currentRun, longestRun, note };
}

/**
 * FR-081: Detect personal bests transparently from real logged sets.
 */
export function computePersonalBests(
  sessions: CompletedSessionRecord[],
  exerciseById: Record<string, Exercise>,
): PersonalBest[] {
  const ordered = sortSessionsChronologically(sessions);
  const bestByExercise = new Map<string, PersonalBest>();

  for (const session of ordered) {
    for (const set of session.loggedSets) {
      if (!set.completed) continue;
      const exName = exerciseById[set.exerciseId]?.name ?? set.exerciseId;
      const weight = set.weight ?? 0;
      const existing = bestByExercise.get(set.exerciseId);

      if (!existing) {
        bestByExercise.set(set.exerciseId, {
          exerciseId: set.exerciseId,
          exerciseName: exName,
          weight: weight > 0 ? weight : null,
          reps: set.reps,
          achievedAt: set.completedAt,
          reason: 'First logged completion of this movement.',
        });
        continue;
      }

      const existingWeight = existing.weight ?? 0;
      if (weight > existingWeight) {
        bestByExercise.set(set.exerciseId, {
          exerciseId: set.exerciseId,
          exerciseName: exName,
          weight,
          reps: set.reps,
          achievedAt: set.completedAt,
          reason: `Higher weight (${weight} kg vs ${existingWeight} kg).`,
        });
      } else if (weight === existingWeight && set.reps > existing.reps) {
        bestByExercise.set(set.exerciseId, {
          exerciseId: set.exerciseId,
          exerciseName: exName,
          weight: weight > 0 ? weight : null,
          reps: set.reps,
          achievedAt: set.completedAt,
          reason:
            weight > 0
              ? `More reps at ${weight} kg (${set.reps} vs ${existing.reps}).`
              : `More reps (${set.reps} vs ${existing.reps}).`,
        });
      }
    }
  }

  return Array.from(bestByExercise.values()).sort(
    (a, b) => new Date(b.achievedAt).getTime() - new Date(a.achievedAt).getTime(),
  );
}

/**
 * FR-080: Top favourite exercises by completed planned set count.
 */
export function computeFavouriteExercises(
  sessions: CompletedSessionRecord[],
  exerciseById: Record<string, Exercise>,
  limit = 4,
): FavouriteExercise[] {
  const counts = new Map<string, number>();
  for (const session of sessions) {
    for (const set of session.loggedSets) {
      if (!set.completed) continue;
      counts.set(set.exerciseId, (counts.get(set.exerciseId) ?? 0) + 1);
    }
  }

  return Array.from(counts.entries())
    .map(([exerciseId, count]) => ({
      exerciseId,
      exerciseName: exerciseById[exerciseId]?.name ?? exerciseId,
      count,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

/**
 * FR-083 & FR-111: Non-monetary badges with transparent earning rules.
 * Based strictly on planned completion & milestones — never excessive volume.
 */
export function computeBadges(params: {
  sessions: CompletedSessionRecord[];
  weeksCompleted: number;
  personalBestsCount: number;
  totalPlannedSets: number;
}): MilestoneBadge[] {
  const { sessions, weeksCompleted, personalBestsCount, totalPlannedSets } = params;
  return [
    {
      id: 'first_workout',
      title: 'First Step',
      rule: 'Finish 1 workout session (including a 10-min session).',
      earned: sessions.length >= 1,
      progressLabel: `${Math.min(1, sessions.length)} / 1 session`,
    },
    {
      id: 'first_week',
      title: 'Full Week',
      rule: 'Complete all planned days inside one local Mon–Sun week.',
      earned: weeksCompleted >= 1,
      progressLabel: `${Math.min(1, weeksCompleted)} / 1 week`,
    },
    {
      id: 'first_pr',
      title: 'First Record',
      rule: 'Log a personal best (first completion, more reps, or more weight).',
      earned: personalBestsCount >= 1,
      progressLabel: `${Math.min(1, personalBestsCount)} / 1 PR`,
    },
    {
      id: 'ten_planned_sets',
      title: 'Steady Builder',
      rule: 'Complete 10 planned sets across your sessions.',
      earned: totalPlannedSets >= 10,
      progressLabel: `${Math.min(10, totalPlannedSets)} / 10 planned sets`,
    },
  ];
}

/**
 * Simple weekly consistency bars for the last `numWeeks` local Mon–Sun weeks.
 */
export function computeWeeklyConsistencyBars(
  sessions: CompletedSessionRecord[],
  weeklyTarget: number,
  now: Date = new Date(),
  numWeeks = 6,
): WeeklyBarPoint[] {
  const currentMonday = getLocalMondayStart(now);
  const bars: WeeklyBarPoint[] = [];

  for (let i = numWeeks - 1; i >= 0; i -= 1) {
    const start = new Date(currentMonday);
    start.setDate(currentMonday.getDate() - i * 7);
    const end = new Date(start);
    end.setDate(start.getDate() + 7);

    const count = sessions.filter((s) => {
      const t = new Date(s.endedAt).getTime();
      return t >= start.getTime() && t < end.getTime();
    }).length;

    const label = `${start.getDate()}/${start.getMonth() + 1}`;
    bars.push({
      weekStartIso: getLocalDayKey(start),
      label,
      sessions: count,
      target: Math.max(1, weeklyTarget),
    });
  }

  return bars;
}

/**
 * Simple strength/rep progression points for one exercise.
 */
export function computeStrengthTrend(
  sessions: CompletedSessionRecord[],
  exerciseId: string,
): StrengthPoint[] {
  const ordered = sortSessionsChronologically(sessions);
  const points: StrengthPoint[] = [];

  for (const session of ordered) {
    const matching = session.loggedSets.filter(
      (s) => s.exerciseId === exerciseId && s.completed,
    );
    if (matching.length === 0) continue;

    const topWeight = Math.max(...matching.map((s) => s.weight ?? 0));
    const topReps = Math.max(...matching.map((s) => s.reps));
    const d = new Date(session.endedAt);
    points.push({
      dateLabel: `${d.getDate()}/${d.getMonth() + 1}`,
      topReps,
      topWeight,
    });
  }

  return points.slice(-6);
}

/**
 * FR-084: Weekly or monthly recap using effort & progress only (no body data).
 */
export function computeRecap(
  sessions: CompletedSessionRecord[],
  period: 'week' | 'month',
  now: Date = new Date(),
  exerciseById: Record<string, Exercise> = {},
): RecapSummary {
  const start =
    period === 'week'
      ? getLocalMondayStart(now)
      : new Date(now.getFullYear(), now.getMonth(), 1);
  const filtered = sessions.filter(
    (s) => new Date(s.endedAt).getTime() >= start.getTime(),
  );

  const plannedSets = filtered.reduce((sum, s) => sum + s.plannedSetsCompleted, 0);
  const totalSeconds = filtered.reduce((sum, s) => sum + s.durationSeconds, 0);
  const prsSet = computePersonalBests(filtered, exerciseById).length;

  return {
    period,
    label: period === 'week' ? 'This week (Mon–Sun)' : 'This month',
    sessions: filtered.length,
    plannedSets,
    totalMinutes: Math.round(totalSeconds / 60),
    prsSet,
  };
}
