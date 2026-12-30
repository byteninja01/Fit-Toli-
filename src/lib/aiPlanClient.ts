import { EXERCISE_MAP, EXERCISES } from './exercises';
import {
  estimateSessionMinutes,
  generateRulesPlan,
  isExerciseCompatible,
} from './rules';
import type { UserPreferences, WorkoutPlan } from './types';

export interface AiPlanProposalResult {
  plan: WorkoutPlan;
  fallbackUsed: boolean;
  notice?: string;
}

interface RawApiPlanResponse {
  days?: Array<{
    title: string;
    items: Array<{
      exerciseId: string;
      sets: number;
      repMin: number;
      repMax: number;
    }>;
  }>;
  reason?: string;
  source?: 'ai' | 'rules';
  fallbackUsed?: boolean;
  errorCode?: string;
}

/**
 * FR-037, FR-038, FR-130 to FR-135:
 * Calls POST /api/plan with ONLY permitted planning fields (never nickname,
 * user id, email, invite code, DOB, or body data).
 * Falls back cleanly to the deterministic rules-based Standard plan on any error.
 */
export async function requestPlanProposal(params: {
  preferences: UserPreferences;
  note?: string;
  nextVersion: number;
}): Promise<AiPlanProposalResult> {
  const { preferences, note, nextVersion } = params;

  const allowedIds = EXERCISES.filter((ex) =>
    isExerciseCompatible(ex, preferences),
  ).map((ex) => ex.id);

  // Strict allow-listed payload — zero personal identifiers (FR-132)
  const payload = {
    goal: preferences.goal,
    experience: preferences.experience,
    days_per_week: preferences.daysPerWeek,
    duration_minutes: preferences.durationMinutes,
    environment: preferences.environment,
    equipment: preferences.equipment,
    note: note?.trim() ? note.trim().slice(0, 200) : undefined,
    allowed_exercise_ids: allowedIds,
  };

  try {
    const response = await fetch('/api/plan', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error('HTTP_ERROR');
    }

    const data = (await response.json()) as RawApiPlanResponse;
    if (!data.days || data.days.length === 0) {
      throw new Error('EMPTY_DAYS');
    }

    const mappedDays = data.days.map((day, idx) => ({
      dayNumber: idx + 1,
      title: day.title,
      estimatedMinutes: estimateSessionMinutes(day.items, EXERCISE_MAP),
      items: day.items,
    }));

    const isAi = data.source === 'ai' && !data.fallbackUsed;
    return {
      plan: {
        id: `${isAi ? 'ai' : 'rules'}-v${nextVersion}-${Date.now()}`,
        version: nextVersion,
        source: isAi ? 'ai' : 'rules',
        reason:
          data.reason ??
          (isAi
            ? 'AI-assisted plan matched to your preferences.'
            : 'Standard plan generated from deterministic rules.'),
        days: mappedDays,
        createdAt: new Date().toISOString(),
        acceptedAt: null,
      },
      fallbackUsed: !isAi,
      notice: isAi
        ? undefined
        : 'AI was unavailable or skipped your note for safety — showing a Standard plan instead.',
    };
  } catch {
    const fallback = generateRulesPlan(preferences, EXERCISES, {
      version: nextVersion,
    });
    return {
      plan: fallback,
      fallbackUsed: true,
      notice:
        'AI service could not be reached right now — showing a Standard plan instead.',
    };
  }
}
