import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import {
  MAX_REPS,
  MAX_SETS,
  MIN_REPS,
  MIN_SETS,
  estimateSessionMinutes,
  generateRulesPlan,
  getSwapAlternatives,
  isExerciseCompatible,
  validatePlanItemEdit,
} from './rules.ts';
import type {
  DaysPerWeekOption,
  DurationMinutesOption,
  EnvironmentOption,
  EquipmentOption,
  Exercise,
  ExperienceOption,
  GoalOption,
  UserPreferences,
} from './types.ts';

const catalogue: Exercise[] = JSON.parse(
  readFileSync(new URL('../data/exercises.json', import.meta.url), 'utf8'),
) as Exercise[];

const exerciseMap: Record<string, Exercise> = Object.fromEntries(
  catalogue.map((ex) => [ex.id, ex]),
);

const GOALS: GoalOption[] = [
  'general_fitness',
  'strength',
  'build_routine',
  'stay_active',
];
const EXPERIENCES: ExperienceOption[] = ['never', 'some'];
const DAYS: DaysPerWeekOption[] = [2, 3, 4];
const DURATIONS: DurationMinutesOption[] = [10, 20, 30, 45];
const ENVIRONMENTS: EnvironmentOption[] = ['home', 'gym'];

const EQUIPMENT_SETS: Record<EnvironmentOption, EquipmentOption[][]> = {
  home: [
    ['bodyweight'],
    ['bodyweight', 'dumbbells'],
    ['bodyweight', 'resistance_band'],
    ['bodyweight', 'dumbbells', 'resistance_band'],
  ],
  gym: [
    ['bodyweight'],
    ['bodyweight', 'dumbbells'],
    ['bodyweight', 'machine', 'cable'],
    ['bodyweight', 'dumbbells', 'machine', 'cable'],
  ],
};

describe('generateRulesPlan (FR-030 to FR-035, FR-025)', () => {
  it('contains ~30 curated exercises including walking and mobility', () => {
    assert.ok(catalogue.length >= 25 && catalogue.length <= 40);
    assert.ok(catalogue.some((ex) => ex.movementPattern === 'walking'));
    assert.ok(catalogue.some((ex) => ex.movementPattern === 'mobility'));
    // Every exercise ID must be unique
    assert.equal(new Set(catalogue.map((ex) => ex.id)).size, catalogue.length);
  });

  it('produces a valid deterministic plan for every option combination', () => {
    let checked = 0;

    for (const goal of GOALS) {
      for (const experience of EXPERIENCES) {
        for (const daysPerWeek of DAYS) {
          for (const durationMinutes of DURATIONS) {
            for (const environment of ENVIRONMENTS) {
              for (const equipment of EQUIPMENT_SETS[environment]) {
                const prefs: UserPreferences = {
                  goal,
                  experience,
                  daysPerWeek,
                  durationMinutes,
                  environment,
                  equipment,
                  updatedAt: '2026-12-28T00:00:00.000Z',
                };

                const fixedTs = '2026-12-28T00:00:00.000Z';
                const planA = generateRulesPlan(prefs, catalogue, {
                  createdAt: fixedTs,
                });
                const planB = generateRulesPlan(prefs, catalogue, {
                  createdAt: fixedTs,
                });

                // Deterministic output
                assert.deepEqual(planA, planB);

                // Never activated without explicit user acceptance (FR-036)
                assert.equal(planA.acceptedAt, null);
                assert.equal(planA.source, 'rules');
                assert.equal(planA.days.length, daysPerWeek);

                for (const day of planA.days) {
                  assert.ok(day.items.length >= 1);
                  const computedMinutes = estimateSessionMinutes(
                    day.items,
                    exerciseMap,
                  );
                  assert.equal(day.estimatedMinutes, computedMinutes);
                  assert.ok(
                    day.estimatedMinutes <= durationMinutes,
                    `Day ${day.dayNumber} (${day.estimatedMinutes}m) exceeded ${durationMinutes}m budget`,
                  );

                  for (const item of day.items) {
                    const ex = exerciseMap[item.exerciseId];
                    assert.ok(ex, `Unknown exerciseId: ${item.exerciseId}`);
                    if (!ex) return;
                    assert.ok(
                      isExerciseCompatible(ex, prefs),
                      `Incompatible exercise ${ex.id} for ${environment} / ${equipment.join(',')}`,
                    );
                    assert.ok(item.sets >= MIN_SETS && item.sets <= MAX_SETS);
                    assert.ok(item.repMin >= MIN_REPS && item.repMin <= MAX_REPS);
                    assert.ok(item.repMax >= item.repMin && item.repMax <= MAX_REPS);
                  }
                }

                checked += 1;
              }
            }
          }
        }
      }
    }

    assert.equal(checked, 4 * 2 * 3 * 4 * 2 * 4);
  });

  it('returns only same-movement-pattern compatible swap alternatives', () => {
    const homeBodyweight = { environment: 'home' as const, equipment: ['bodyweight' as const] };
    const alts = getSwapAlternatives('bodyweight_squat', homeBodyweight, catalogue);
    assert.ok(alts.length >= 1);
    for (const alt of alts) {
      assert.equal(alt.movementPattern, 'squat');
      assert.ok(alt.id !== 'bodyweight_squat');
      assert.ok(isExerciseCompatible(alt, homeBodyweight));
    }
  });

  it('validates sets (1-4) and reps (1-20) edits', () => {
    assert.equal(validatePlanItemEdit({ sets: 3, repMin: 8, repMax: 12 }), null);
    assert.ok(validatePlanItemEdit({ sets: 0, repMin: 8, repMax: 12 }) !== null);
    assert.ok(validatePlanItemEdit({ sets: 5, repMin: 8, repMax: 12 }) !== null);
    assert.ok(validatePlanItemEdit({ sets: 2, repMin: 0, repMax: 10 }) !== null);
    assert.ok(validatePlanItemEdit({ sets: 2, repMin: 8, repMax: 21 }) !== null);
    assert.ok(validatePlanItemEdit({ sets: 2, repMin: 12, repMax: 8 }) !== null);
  });
});
