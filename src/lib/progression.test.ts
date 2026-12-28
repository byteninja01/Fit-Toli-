import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  adaptItemsForSessionMode,
  computeProgressionSuggestions,
} from './progression.ts';
import type { CompletedSessionRecord, Exercise, PlanItem } from './types.ts';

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

const sampleItems: PlanItem[] = [
  { exerciseId: 'bodyweight_squat', sets: 2, repMin: 8, repMax: 12 },
  { exerciseId: 'bodyweight_squat', sets: 3, repMin: 8, repMax: 12 },
  { exerciseId: 'bodyweight_squat', sets: 2, repMin: 8, repMax: 12 },
  { exerciseId: 'bodyweight_squat', sets: 2, repMin: 8, repMax: 12 },
];

function makeSession(
  id: string,
  reps: number,
  effort: CompletedSessionRecord['effort'],
  planned = true,
): CompletedSessionRecord {
  return {
    id,
    planId: 'plan-1',
    planVersion: 1,
    dayIndex: 0,
    dayTitle: 'Full Body A',
    readiness: 'normal',
    effort,
    isShort: false,
    startedAt: '2026-12-28T06:00:00.000Z',
    endedAt: '2026-12-28T06:20:00.000Z',
    durationSeconds: 1200,
    plannedSetsCompleted: 2,
    extraSetsCompleted: 0,
    loggedSets: [
      {
        setKey: `${id}:bodyweight_squat:1`,
        exerciseId: 'bodyweight_squat',
        setNo: 1,
        planned,
        completed: true,
        reps,
        weight: 0,
        completedAt: '2026-12-28T06:05:00.000Z',
      },
      {
        setKey: `${id}:bodyweight_squat:2`,
        exerciseId: 'bodyweight_squat',
        setNo: 2,
        planned,
        completed: true,
        reps,
        weight: 0,
        completedAt: '2026-12-28T06:07:00.000Z',
      },
    ],
  };
}

describe('adaptItemsForSessionMode (FR-046, FR-051)', () => {
  it('reduces sets by 1 (min 1) for reduced_sets mode', () => {
    const adapted = adaptItemsForSessionMode(sampleItems, 'reduced_sets');
    assert.equal(adapted[0]?.sets, 1);
    assert.equal(adapted[1]?.sets, 2);
  });

  it('shortens to max 3 exercises and max 2 sets for short_10m mode', () => {
    const adapted = adaptItemsForSessionMode(sampleItems, 'short_10m');
    assert.equal(adapted.length, 3);
    assert.ok(adapted.every((item) => item.sets <= 2));
  });
});

describe('computeProgressionSuggestions (SRS 9.2)', () => {
  const oneItem: PlanItem[] = [
    { exerciseId: 'bodyweight_squat', sets: 2, repMin: 8, repMax: 12 },
  ];

  it('suggests +2 reps when all planned sets hit repMax with Easy effort', () => {
    const suggestions = computeProgressionSuggestions({
      latestSession: makeSession('s1', 12, 'easy'),
      previousSessions: [],
      planItems: oneItem,
      exerciseById: { bodyweight_squat: squat },
      effort: 'easy',
    });
    assert.equal(suggestions.length, 1);
    assert.equal(suggestions[0]?.kind, 'add_reps');
    assert.equal(suggestions[0]?.proposedRepMax, 14);
  });

  it('suggests holding steady after two consecutive Hard sessions', () => {
    const suggestions = computeProgressionSuggestions({
      latestSession: makeSession('s2', 10, 'hard'),
      previousSessions: [makeSession('s1', 10, 'hard')],
      planItems: oneItem,
      exerciseById: { bodyweight_squat: squat },
      effort: 'hard',
    });
    assert.equal(suggestions.length, 1);
    assert.equal(suggestions[0]?.kind, 'hold');
  });

  it('suggests load note when already at top of 20-rep range', () => {
    const maxItem: PlanItem[] = [
      { exerciseId: 'bodyweight_squat', sets: 2, repMin: 15, repMax: 20 },
    ];
    const suggestions = computeProgressionSuggestions({
      latestSession: makeSession('s3', 20, 'ok'),
      previousSessions: [],
      planItems: maxItem,
      exerciseById: { bodyweight_squat: squat },
      effort: 'ok',
    });
    assert.equal(suggestions.length, 1);
    assert.equal(suggestions[0]?.kind, 'add_load');
  });

  it('ignores extra unplanned sets when computing progression', () => {
    const suggestions = computeProgressionSuggestions({
      latestSession: makeSession('s4', 12, 'easy', false),
      previousSessions: [],
      planItems: oneItem,
      exerciseById: { bodyweight_squat: squat },
      effort: 'easy',
    });
    assert.equal(suggestions.length, 0);
  });
});
