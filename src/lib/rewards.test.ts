import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { computeRewardLedger, POINTS_RULES } from './rewards.ts';
import type { CompletedSessionRecord } from './types.ts';

function makeSession(
  id: string,
  endedAt: string,
  plannedCount: number,
  extraCount = 0,
): CompletedSessionRecord {
  const loggedSets = [
    ...Array.from({ length: plannedCount }, (_, idx) => ({
      setKey: `${id}:squat:${idx + 1}`,
      exerciseId: 'bodyweight_squat',
      setNo: idx + 1,
      planned: true,
      completed: true,
      reps: 10,
      weight: 0,
      completedAt: endedAt,
    })),
    ...Array.from({ length: extraCount }, (_, idx) => ({
      setKey: `${id}:squat:extra-${idx + 1}`,
      exerciseId: 'bodyweight_squat',
      setNo: plannedCount + idx + 1,
      planned: false,
      completed: true,
      reps: 10,
      weight: 0,
      completedAt: endedAt,
    })),
  ];

  return {
    id,
    planId: 'plan-1',
    planVersion: 1,
    dayIndex: 0,
    dayTitle: 'Full Body A',
    readiness: 'normal',
    effort: 'ok',
    isShort: false,
    startedAt: endedAt,
    endedAt,
    durationSeconds: 1200,
    plannedSetsCompleted: plannedCount,
    extraSetsCompleted: extraCount,
    loggedSets,
  };
}

describe('computeRewardLedger (FR-110, FR-111)', () => {
  it('never awards points for extra unplanned sets', () => {
    const s = makeSession('s1', new Date(2026, 11, 28, 9, 0).toISOString(), 2, 5);
    const ledger = computeRewardLedger({
      sessions: [s],
      weeklyTarget: 3,
      cheeredSessionIds: [],
    });
    assert.equal(ledger.totalPoints, 2 * POINTS_RULES.plannedSet);
  });

  it('never awards duplicate points when the same session or cheer is passed twice', () => {
    const s = makeSession('s1', new Date(2026, 11, 28, 9, 0).toISOString(), 2, 0);
    const ledger = computeRewardLedger({
      sessions: [s],
      weeklyTarget: 3,
      cheeredSessionIds: ['cheer-1', 'cheer-1'],
    });
    assert.equal(
      ledger.totalPoints,
      2 * POINTS_RULES.plannedSet + POINTS_RULES.cheer,
    );
  });

  it('awards comeback and weekly consistency points once each', () => {
    const s1 = makeSession('s1', new Date(2026, 11, 21, 9, 0).toISOString(), 1); // Mon
    const s2 = makeSession('s2', new Date(2026, 11, 26, 9, 0).toISOString(), 1); // Sat (5 days later -> comeback + week target 2)

    const ledger = computeRewardLedger({
      sessions: [s1, s2],
      weeklyTarget: 2,
      cheeredSessionIds: [],
    });

    const expected =
      2 * POINTS_RULES.plannedSet +
      POINTS_RULES.comeback +
      POINTS_RULES.weekConsistency;
    assert.equal(ledger.totalPoints, expected);
  });
});
