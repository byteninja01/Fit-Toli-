import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  computeBadges,
  computePersonalBests,
  computePlannedDayStreak,
  computeRecap,
  computeWeeksCompleted,
  getLocalMondayStart,
  getRescheduledNextOpenDay,
  shouldShowWelcomeBack,
} from './progressStats.ts';
import type { CompletedSessionRecord, Exercise } from './types.ts';

const squat: Exercise = {
  id: 'bodyweight_squat',
  name: 'Bodyweight Squat',
  movementPattern: 'squat',
  equipment: ['bodyweight'],
  environments: ['home', 'gym'],
  targetArea: 'Legs',
  level: 'beginner',
  cues: ['Sit back.'],
  restSeconds: 60,
  image: '/exercises/squat.svg',
  source: 'free-exercise-db',
};

function makeSession(
  id: string,
  endedAtIso: string,
  reps = 10,
  weight: number | null = 0,
  plannedSets = 3,
): CompletedSessionRecord {
  return {
    id,
    planId: 'plan-1',
    planVersion: 1,
    dayIndex: 0,
    dayTitle: 'Full Body A',
    readiness: 'normal',
    effort: 'ok',
    isShort: false,
    startedAt: endedAtIso,
    endedAt: endedAtIso,
    durationSeconds: 1200,
    plannedSetsCompleted: plannedSets,
    extraSetsCompleted: 0,
    loggedSets: [
      {
        setKey: `${id}:bodyweight_squat:1`,
        exerciseId: 'bodyweight_squat',
        setNo: 1,
        planned: true,
        completed: true,
        reps,
        weight,
        completedAt: endedAtIso,
      },
    ],
  };
}

describe('local Monday week boundary (FR-090)', () => {
  it('treats Sunday as the last day of the prior week and Monday as a new week', () => {
    const sunday = new Date(2026, 11, 27, 23, 59, 0); // Sun Dec 27, 2026
    const monday = new Date(2026, 11, 28, 0, 0, 0); // Mon Dec 28, 2026

    const sunStart = getLocalMondayStart(sunday);
    const monStart = getLocalMondayStart(monday);

    assert.equal(sunStart.getFullYear(), 2026);
    assert.equal(sunStart.getMonth(), 11);
    assert.equal(sunStart.getDate(), 21);

    assert.equal(monStart.getFullYear(), 2026);
    assert.equal(monStart.getMonth(), 11);
    assert.equal(monStart.getDate(), 28);
  });
});

describe('welcome-back & reschedule (FR-092, FR-093)', () => {
  it('shows welcome-back after 4+ inactive days and hides at 3 days', () => {
    const now = new Date(2026, 11, 28, 12, 0, 0);
    const threeDaysAgo = [makeSession('s1', new Date(2026, 11, 25, 10, 0, 0).toISOString())];
    const fourDaysAgo = [makeSession('s2', new Date(2026, 11, 24, 10, 0, 0).toISOString())];

    assert.equal(shouldShowWelcomeBack(threeDaysAgo, now), false);
    assert.equal(shouldShowWelcomeBack(fourDaysAgo, now), true);
  });

  it('moves missed workout to the next open day without doubling volume', () => {
    const now = new Date(2026, 11, 28, 12, 0, 0); // Mon Dec 28
    const sessions = [makeSession('s1', new Date(2026, 11, 28, 7, 0, 0).toISOString())];
    const next = getRescheduledNextOpenDay(sessions, now);
    assert.equal(next.label, 'Tomorrow');
    assert.equal(next.isoDate, '2026-12-29');
  });
});

describe('planned-day streak (FR-095)', () => {
  it('keeps run across rest days, restarts current run after a miss, preserves longest run', () => {
    const sessions = [
      makeSession('s1', new Date(2026, 11, 1, 9, 0, 0).toISOString()),
      makeSession('s2', new Date(2026, 11, 4, 9, 0, 0).toISOString()), // 3-day gap (rest days OK)
      makeSession('s3', new Date(2026, 11, 7, 9, 0, 0).toISOString()), // 3-day gap (run = 3)
      // Big miss: 10 days later
      makeSession('s4', new Date(2026, 11, 17, 9, 0, 0).toISOString()),
    ];

    const nowStillActive = new Date(2026, 11, 18, 9, 0, 0);
    const active = computePlannedDayStreak(sessions, 3, nowStillActive);
    assert.equal(active.longestRun, 3);
    assert.equal(active.currentRun, 1);

    const nowAfterMiss = new Date(2026, 11, 28, 9, 0, 0);
    const afterMiss = computePlannedDayStreak(sessions, 3, nowAfterMiss);
    assert.equal(afterMiss.longestRun, 3);
    assert.equal(afterMiss.currentRun, 0);
  });
});

describe('weeks, PRs, badges & recaps (FR-080 to FR-084)', () => {
  it('counts completed weeks accurately and never drops earned progress', () => {
    const sessions = [
      makeSession('w1a', new Date(2026, 11, 14, 9, 0, 0).toISOString()), // Mon
      makeSession('w1b', new Date(2026, 11, 16, 9, 0, 0).toISOString()), // Wed
      makeSession('w2a', new Date(2026, 11, 22, 9, 0, 0).toISOString()), // Tue
    ];
    assert.equal(computeWeeksCompleted(sessions, 2), 1);
  });

  it('detects PR progression from first completion to more reps to higher weight', () => {
    const sessions = [
      makeSession('p1', new Date(2026, 11, 20, 9, 0, 0).toISOString(), 8, 0),
      makeSession('p2', new Date(2026, 11, 22, 9, 0, 0).toISOString(), 12, 0),
      makeSession('p3', new Date(2026, 11, 24, 9, 0, 0).toISOString(), 10, 5),
    ];
    const prs = computePersonalBests(sessions, { bodyweight_squat: squat });
    assert.equal(prs.length, 1);
    assert.equal(prs[0]?.weight, 5);
    assert.equal(prs[0]?.reps, 10);
    assert.ok(prs[0]?.reason.includes('Higher weight'));
  });

  it('computes weekly and monthly recaps and badge earning rules from real logs', () => {
    const now = new Date(2026, 11, 28, 12, 0, 0); // Mon Dec 28
    const sessions = [
      makeSession('r1', new Date(2026, 11, 10, 9, 0, 0).toISOString(), 8, 0, 3),
      makeSession('r2', new Date(2026, 11, 28, 8, 0, 0).toISOString(), 10, 0, 4),
    ];
    const weekRecap = computeRecap(sessions, 'week', now, { bodyweight_squat: squat });
    const monthRecap = computeRecap(sessions, 'month', now, { bodyweight_squat: squat });

    assert.equal(weekRecap.sessions, 1);
    assert.equal(weekRecap.plannedSets, 4);
    assert.equal(monthRecap.sessions, 2);
    assert.equal(monthRecap.plannedSets, 7);

    const badges = computeBadges({
      sessions,
      weeksCompleted: 0,
      personalBestsCount: 1,
      totalPlannedSets: 7,
    });
    assert.equal(badges.find((b) => b.id === 'first_workout')?.earned, true);
    assert.equal(badges.find((b) => b.id === 'first_week')?.earned, false);
    assert.equal(badges.find((b) => b.id === 'first_pr')?.earned, true);
    assert.equal(badges.find((b) => b.id === 'ten_planned_sets')?.earned, false);
  });
});
