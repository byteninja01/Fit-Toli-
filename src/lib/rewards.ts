import { getLocalMondayStart } from './progressStats.ts';
import type { CompletedSessionRecord } from './types.ts';

export type RewardEventKind = 'planned_set' | 'week_consistency' | 'comeback' | 'cheer';

export interface RewardEvent {
  /** Deterministic unique key — ensures the same event is never awarded twice. */
  eventKey: string;
  kind: RewardEventKind;
  points: number;
  label: string;
  rule: string;
}

export interface RewardSummary {
  totalPoints: number;
  events: RewardEvent[];
}

export interface SampleOffer {
  id: string;
  title: string;
  costPoints: number;
  description: string;
  label: 'Sample offer - no real partner';
}

export const SAMPLE_OFFERS: SampleOffer[] = [
  {
    id: 'offer_gym_pass',
    title: '1-Day Local Gym Pass',
    costPoints: 40,
    description: 'Concept preview for a future beginner-friendly partner pass.',
    label: 'Sample offer - no real partner',
  },
  {
    id: 'offer_stretch_mat',
    title: '10% Off Starter Mat',
    costPoints: 60,
    description: 'Concept preview for a future sportswear or gear discount.',
    label: 'Sample offer - no real partner',
  },
  {
    id: 'offer_community_badge',
    title: 'Trail Supporter Pin (Digital)',
    costPoints: 25,
    description: 'Non-monetary milestone preview for supportive squad members.',
    label: 'Sample offer - no real partner',
  },
];

export const POINTS_RULES = {
  plannedSet: 2,
  weekConsistency: 15,
  comeback: 10,
  cheer: 3,
} as const;

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * FR-110 & FR-111: Compute auditable, idempotent points strictly from:
 * - completed planned sets (+2 pts; extra unplanned sets = 0 pts)
 * - completed week meeting target (+15 pts)
 * - comeback session after 4+ inactive days (+10 pts)
 * - cheers sent (+3 pts, 1 per session)
 * Duplicate eventKeys are always deduplicated so points are never awarded twice.
 */
export function computeRewardLedger(params: {
  sessions: CompletedSessionRecord[];
  weeklyTarget: number;
  cheeredSessionIds: string[];
}): RewardSummary {
  const { sessions, weeklyTarget, cheeredSessionIds } = params;
  const eventMap = new Map<string, RewardEvent>();
  const safeTarget = Math.max(1, weeklyTarget);

  const ordered = [...sessions].sort(
    (a, b) => new Date(a.endedAt).getTime() - new Date(b.endedAt).getTime(),
  );

  const addEvent = (event: RewardEvent) => {
    if (!eventMap.has(event.eventKey)) {
      eventMap.set(event.eventKey, event);
    }
  };

  const weekCounts = new Map<string, number>();

  for (let i = 0; i < ordered.length; i += 1) {
    const session = ordered[i]!;

    // 1. Planned sets only (extra unplanned sets earn 0 pts)
    for (const set of session.loggedSets) {
      if (!set.planned || !set.completed) continue;
      addEvent({
        eventKey: `planned_set:${set.setKey}`,
        kind: 'planned_set',
        points: POINTS_RULES.plannedSet,
        label: `+${POINTS_RULES.plannedSet} pts · Planned set`,
        rule: 'Awarded once per completed planned set. Extra sets earn 0 pts.',
      });
    }

    // 2. Comeback after 4+ inactive days
    if (i > 0) {
      const prev = new Date(ordered[i - 1]!.endedAt);
      const curr = new Date(session.endedAt);
      const prevDay = new Date(prev.getFullYear(), prev.getMonth(), prev.getDate()).getTime();
      const currDay = new Date(curr.getFullYear(), curr.getMonth(), curr.getDate()).getTime();
      const gapDays = Math.floor((currDay - prevDay) / MS_PER_DAY);
      if (gapDays >= 4) {
        addEvent({
          eventKey: `comeback:${session.id}`,
          kind: 'comeback',
          points: POINTS_RULES.comeback,
          label: `+${POINTS_RULES.comeback} pts · Welcome-back session`,
          rule: 'Awarded when returning after 4 or more inactive days.',
        });
      }
    }

    // 3. Weekly consistency (Mon–Sun local week)
    const monday = getLocalMondayStart(new Date(session.endedAt));
    const weekKey = `${monday.getFullYear()}-${String(monday.getMonth() + 1).padStart(2, '0')}-${String(monday.getDate()).padStart(2, '0')}`;
    const nextCount = (weekCounts.get(weekKey) ?? 0) + 1;
    weekCounts.set(weekKey, nextCount);

    if (nextCount >= safeTarget) {
      addEvent({
        eventKey: `week:${weekKey}`,
        kind: 'week_consistency',
        points: POINTS_RULES.weekConsistency,
        label: `+${POINTS_RULES.weekConsistency} pts · Weekly goal (${weekKey})`,
        rule: 'Awarded once per local Mon–Sun week when you hit your planned days.',
      });
    }
  }

  // 4. Cheers sent (unique per cheered session)
  for (const sessionId of new Set(cheeredSessionIds)) {
    addEvent({
      eventKey: `cheer:${sessionId}`,
      kind: 'cheer',
      points: POINTS_RULES.cheer,
      label: `+${POINTS_RULES.cheer} pts · Cheered a friend`,
      rule: 'Awarded once per cheered session.',
    });
  }

  const events = Array.from(eventMap.values());
  const totalPoints = events.reduce((sum, ev) => sum + ev.points, 0);

  return { totalPoints, events };
}
