import type {
  ActivityLogEntry,
  CompletedSessionRecord,
  EventRegistration,
  SportInterestId,
} from './types';

export type WrappedPeriod = 'month' | 'year';

export interface WrappedSummary {
  period: WrappedPeriod;
  periodLabel: string;
  isSamplePreview: boolean;
  gymSessions: number;
  sportSessions: number;
  totalSessions: number;
  totalMinutes: number;
  plannedSets: number;
  topSport: { id: SportInterestId; count: number; minutes: number } | null;
  topExerciseName: string | null;
  eventsJoined: number;
  eventsOrganised: number;
  certificatesEarned: number;
  archetypeTitle: string;
  archetypeTagline: string;
  consistencyDays: number;
}

function isInPeriod(
  isoDate: string,
  period: WrappedPeriod,
  now: Date,
): boolean {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return false;
  if (period === 'year') {
    return date.getFullYear() === now.getFullYear();
  }
  return (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth()
  );
}

function pickArchetype(params: {
  totalSessions: number;
  eventsJoined: number;
  eventsOrganised: number;
  topSportId: SportInterestId | null;
}): { title: string; tagline: string } {
  if (params.eventsOrganised > 0) {
    return {
      title: 'Toli Captain',
      tagline: 'You bring people together and turn movement into community.',
    };
  }
  if (params.topSportId === 'running') {
    return {
      title: 'Sunrise Pacer',
      tagline: 'One stride at a time — steady rhythm beats perfection.',
    };
  }
  if (params.topSportId === 'badminton' || params.topSportId === 'cricket') {
    return {
      title: 'All-Rounder',
      tagline: 'Fitness feels effortless when you play what you love.',
    };
  }
  if (params.totalSessions >= 12) {
    return {
      title: 'Consistency Champ',
      tagline: 'You kept showing up — every rep moved you forward.',
    };
  }
  if (params.eventsJoined >= 2) {
    return {
      title: 'Community Mover',
      tagline: 'Shared miles and coffee stops keep the momentum alive.',
    };
  }
  return {
    title: 'Momentum Builder',
    tagline: 'Every session logged is proof that you kept the promise.',
  };
}

export function computeWrappedSummary(params: {
  period: WrappedPeriod;
  sessions: CompletedSessionRecord[];
  activities: ActivityLogEntry[];
  eventRegs: EventRegistration[];
  exerciseNameById: Record<string, { name: string }>;
  now?: Date;
}): WrappedSummary {
  const now = params.now ?? new Date();
  const periodLabel =
    params.period === 'year'
      ? `${now.getFullYear()} Wrapped`
      : now.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

  const filteredSessions = params.sessions.filter((s) =>
    isInPeriod(s.endedAt, params.period, now),
  );
  const filteredActivities = params.activities.filter((a) =>
    isInPeriod(a.loggedAt, params.period, now),
  );
  const filteredEvents = params.eventRegs.filter((e) =>
    isInPeriod(e.joinedAt, params.period, now),
  );

  const gymMinutes = Math.round(
    filteredSessions.reduce((sum, s) => sum + s.durationSeconds, 0) / 60,
  );
  const sportMinutes = filteredActivities.reduce(
    (sum, a) => sum + a.durationMinutes,
    0,
  );
  const plannedSets = filteredSessions.reduce(
    (sum, s) => sum + s.plannedSetsCompleted,
    0,
  );

  // Count active distinct calendar days
  const activeDays = new Set<string>();
  filteredSessions.forEach((s) => activeDays.add(s.endedAt.slice(0, 10)));
  filteredActivities.forEach((a) => activeDays.add(a.loggedAt.slice(0, 10)));

  // Top sport across gym sessions + multi-sport logs
  const sportTotals = new Map<
    SportInterestId,
    { count: number; minutes: number }
  >();
  if (filteredSessions.length > 0) {
    sportTotals.set('gym', {
      count: filteredSessions.length,
      minutes: gymMinutes,
    });
  }
  for (const act of filteredActivities) {
    const prev = sportTotals.get(act.sport) ?? { count: 0, minutes: 0 };
    sportTotals.set(act.sport, {
      count: prev.count + 1,
      minutes: prev.minutes + act.durationMinutes,
    });
  }

  let topSport: WrappedSummary['topSport'] = null;
  for (const [id, data] of sportTotals.entries()) {
    if (!topSport || data.minutes > topSport.minutes) {
      topSport = { id, count: data.count, minutes: data.minutes };
    }
  }

  // Top logged exercise
  const exCounts = new Map<string, number>();
  for (const session of filteredSessions) {
    for (const set of session.loggedSets) {
      if (set.completed) {
        exCounts.set(set.exerciseId, (exCounts.get(set.exerciseId) ?? 0) + 1);
      }
    }
  }
  let topExerciseName: string | null = null;
  let maxExCount = 0;
  for (const [id, count] of exCounts.entries()) {
    if (count > maxExCount) {
      maxExCount = count;
      topExerciseName = params.exerciseNameById[id]?.name ?? id;
    }
  }

  const eventsJoined = filteredEvents.length;
  const eventsOrganised = filteredEvents.filter(
    (e) => e.role === 'organiser',
  ).length;
  const certificatesEarned = filteredEvents.filter((e) =>
    Boolean(e.certificateIssuedAt),
  ).length;

  const totalSessions = filteredSessions.length + filteredActivities.length;
  const archetype = pickArchetype({
    totalSessions,
    eventsJoined,
    eventsOrganised,
    topSportId: topSport?.id ?? null,
  });

  return {
    period: params.period,
    periodLabel,
    isSamplePreview: false,
    gymSessions: filteredSessions.length,
    sportSessions: filteredActivities.length,
    totalSessions,
    totalMinutes: gymMinutes + sportMinutes,
    plannedSets,
    topSport,
    topExerciseName,
    eventsJoined,
    eventsOrganised,
    certificatesEarned,
    archetypeTitle: archetype.title,
    archetypeTagline: archetype.tagline,
    consistencyDays: activeDays.size,
  };
}

/** Labelled sample Wrapped so users with 0 logs can still explore the story deck. */
export function buildSampleWrappedSummary(
  period: WrappedPeriod,
  now = new Date(),
): WrappedSummary {
  const isYear = period === 'year';
  return {
    period,
    periodLabel: isYear
      ? `${now.getFullYear()} Wrapped (Sample)`
      : `${now.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })} (Sample)`,
    isSamplePreview: true,
    gymSessions: isYear ? 48 : 8,
    sportSessions: isYear ? 34 : 6,
    totalSessions: isYear ? 82 : 14,
    totalMinutes: isYear ? 2640 : 450,
    plannedSets: isYear ? 390 : 64,
    topSport: {
      id: 'running',
      count: isYear ? 22 : 4,
      minutes: isYear ? 720 : 140,
    },
    topExerciseName: 'Bodyweight Squat',
    eventsJoined: isYear ? 9 : 2,
    eventsOrganised: isYear ? 2 : 1,
    certificatesEarned: isYear ? 9 : 2,
    archetypeTitle: 'Sunrise Pacer',
    archetypeTagline:
      'Sample preview — log workouts, sports, and community runs to unlock your real story!',
    consistencyDays: isYear ? 68 : 11,
  };
}
