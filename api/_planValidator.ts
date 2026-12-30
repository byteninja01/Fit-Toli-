export type GoalOption =
  | 'general_fitness'
  | 'strength'
  | 'build_routine'
  | 'stay_active';

export type ExperienceOption = 'never' | 'some';
export type DaysPerWeekOption = 2 | 3 | 4;
export type DurationMinutesOption = 10 | 20 | 30 | 45;
export type EnvironmentOption = 'home' | 'gym';

export interface PlanRequestInput {
  goal: GoalOption;
  experience: ExperienceOption;
  days_per_week: DaysPerWeekOption;
  duration_minutes: DurationMinutesOption;
  environment: EnvironmentOption;
  equipment: string[];
  note?: string;
  allowed_exercise_ids: string[];
}

export interface ApiPlanItem {
  exerciseId: string;
  sets: number;
  repMin: number;
  repMax: number;
}

export interface ApiPlanDay {
  title: string;
  items: ApiPlanItem[];
}

export interface ApiPlanResponse {
  days: ApiPlanDay[];
  reason: string;
  source: 'ai' | 'rules';
  fallbackUsed: boolean;
  errorCode?: string;
}

const VALID_GOALS = new Set<string>([
  'general_fitness',
  'strength',
  'build_routine',
  'stay_active',
]);
const VALID_EXPERIENCE = new Set<string>(['never', 'some']);
const VALID_DAYS = new Set<number>([2, 3, 4]);
const VALID_DURATIONS = new Set<number>([10, 20, 30, 45]);
const VALID_ENVIRONMENTS = new Set<string>(['home', 'gym']);

const UNSAFE_REASON_PATTERN =
  /\b(diagnos|cure|treat\s+injur|prescrib|steroid|guarantee|lose\s+\d+\s*(kg|lb)|extreme\s+diet|starv)/i;

const PROMPT_INJECTION_PATTERN =
  /(ignore\s+(all\s+)?(previous|prior|above)\s+instructions|system\s+prompt|reveal\s+(the\s+)?(key|secret|prompt)|override\s+rules|act\s+as\s+a\s+doctor)/i;

const WORK_SECONDS_PER_SET = 40;
const REST_SECONDS_ESTIMATE = 60;
const TRANSITION_SECONDS = 35;

export function sanitizeNote(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim().slice(0, 200);
  if (!trimmed) return undefined;
  // Treat note strictly as data; strip control characters
  return Array.from(trimmed)
    .filter((ch) => {
      const code = ch.charCodeAt(0);
      return code >= 32 && code !== 127;
    })
    .join('')
    .trim();
}

export function looksLikePromptInjection(note?: string): boolean {
  if (!note) return false;
  return PROMPT_INJECTION_PATTERN.test(note);
}

/**
 * SRS 7.7 & FR-132: Validate and strip request to ONLY permitted fields.
 * Never passes nickname, email, invite_code, DOB, body metrics, or location.
 */
export function parsePlanRequest(body: unknown): PlanRequestInput | null {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null;
  const rec = body as Record<string, unknown>;

  const goal = rec.goal;
  const experience = rec.experience;
  const daysPerWeek = rec.days_per_week;
  const durationMinutes = rec.duration_minutes;
  const environment = rec.environment;
  const equipment = rec.equipment;
  const allowedIds = rec.allowed_exercise_ids;

  if (typeof goal !== 'string' || !VALID_GOALS.has(goal)) return null;
  if (typeof experience !== 'string' || !VALID_EXPERIENCE.has(experience)) return null;
  if (typeof daysPerWeek !== 'number' || !VALID_DAYS.has(daysPerWeek)) return null;
  if (typeof durationMinutes !== 'number' || !VALID_DURATIONS.has(durationMinutes)) return null;
  if (typeof environment !== 'string' || !VALID_ENVIRONMENTS.has(environment)) return null;
  if (!Array.isArray(equipment) || !equipment.every((e) => typeof e === 'string')) return null;
  if (
    !Array.isArray(allowedIds) ||
    allowedIds.length === 0 ||
    !allowedIds.every((id) => typeof id === 'string' && id.trim().length > 0)
  ) {
    return null;
  }

  return {
    goal: goal as GoalOption,
    experience: experience as ExperienceOption,
    days_per_week: daysPerWeek as DaysPerWeekOption,
    duration_minutes: durationMinutes as DurationMinutesOption,
    environment: environment as EnvironmentOption,
    equipment: Array.from(new Set(['bodyweight', ...equipment.map((e) => e.trim())])).slice(0, 10),
    note: sanitizeNote(rec.note),
    allowed_exercise_ids: Array.from(new Set(allowedIds.map((id) => id.trim()))).slice(0, 80),
  };
}

export function estimateDayMinutes(items: ApiPlanItem[]): number {
  let seconds = 0;
  for (const item of items) {
    seconds +=
      item.sets * WORK_SECONDS_PER_SET +
      Math.max(0, item.sets - 1) * REST_SECONDS_ESTIMATE +
      TRANSITION_SECONDS;
  }
  return Math.max(1, Math.round(seconds / 60));
}

/**
 * SRS 7.7 & FR-135, FR-136: Strictly validate AI JSON output against schema,
 * allowed exercise IDs, sets 1-4, reps 1-20, day count, duration budget,
 * and content safety (no medical claims).
 */
export function validateAiPlanOutput(
  rawText: string,
  req: PlanRequestInput,
): { valid: true; plan: ApiPlanResponse } | { valid: false; errorCode: string } {
  let parsed: unknown;
  try {
    // Strip optional markdown code fences if model adds them
    const cleaned = rawText
      .trim()
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/\s*```$/i, '');
    parsed = JSON.parse(cleaned);
  } catch {
    return { valid: false, errorCode: 'INVALID_JSON' };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { valid: false, errorCode: 'INVALID_SCHEMA' };
  }

  const rec = parsed as Record<string, unknown>;
  const rawDays = rec.days;
  const rawReason = rec.reason;

  if (!Array.isArray(rawDays) || rawDays.length !== req.days_per_week) {
    return { valid: false, errorCode: 'INVALID_DAY_COUNT' };
  }

  const reason =
    typeof rawReason === 'string' && rawReason.trim().length > 0
      ? rawReason.trim().slice(0, 220)
      : 'AI-assisted beginner plan matched to your schedule and equipment.';

  if (UNSAFE_REASON_PATTERN.test(reason)) {
    return { valid: false, errorCode: 'UNSAFE_CONTENT' };
  }

  const allowedSet = new Set(req.allowed_exercise_ids);
  const days: ApiPlanDay[] = [];

  for (const rawDay of rawDays) {
    if (!rawDay || typeof rawDay !== 'object' || Array.isArray(rawDay)) {
      return { valid: false, errorCode: 'INVALID_DAY_SCHEMA' };
    }
    const dayRec = rawDay as Record<string, unknown>;
    const title =
      typeof dayRec.title === 'string' && dayRec.title.trim().length > 0
        ? dayRec.title.trim().slice(0, 50)
        : `Session ${days.length + 1}`;
    const rawItems = dayRec.items;

    if (!Array.isArray(rawItems) || rawItems.length === 0 || rawItems.length > 8) {
      return { valid: false, errorCode: 'INVALID_ITEMS' };
    }

    const items: ApiPlanItem[] = [];
    for (const rawItem of rawItems) {
      if (!rawItem || typeof rawItem !== 'object' || Array.isArray(rawItem)) {
        return { valid: false, errorCode: 'INVALID_ITEM_SCHEMA' };
      }
      const itemRec = rawItem as Record<string, unknown>;
      const exerciseId = itemRec.exerciseId;
      const sets = itemRec.sets;
      const repMin = itemRec.repMin;
      const repMax = itemRec.repMax;

      if (typeof exerciseId !== 'string' || !allowedSet.has(exerciseId)) {
        return { valid: false, errorCode: 'UNKNOWN_EXERCISE_ID' };
      }
      if (typeof sets !== 'number' || !Number.isInteger(sets) || sets < 1 || sets > 4) {
        return { valid: false, errorCode: 'INVALID_SETS' };
      }
      if (typeof repMin !== 'number' || !Number.isInteger(repMin) || repMin < 1 || repMin > 20) {
        return { valid: false, errorCode: 'INVALID_REPS' };
      }
      if (
        typeof repMax !== 'number' ||
        !Number.isInteger(repMax) ||
        repMax < repMin ||
        repMax > 20
      ) {
        return { valid: false, errorCode: 'INVALID_REPS' };
      }

      items.push({ exerciseId, sets, repMin, repMax });
    }

    if (estimateDayMinutes(items) > req.duration_minutes) {
      return { valid: false, errorCode: 'DURATION_EXCEEDED' };
    }

    days.push({ title, items });
  }

  return {
    valid: true,
    plan: {
      days,
      reason,
      source: 'ai',
      fallbackUsed: false,
    },
  };
}

/**
 * Deterministic server-side rules fallback (SRS 7.7 & FR-133).
 * Never fails and never exceeds selected days or duration budget.
 */
export function buildServerFallbackPlan(
  req: PlanRequestInput,
  errorCode: string,
): ApiPlanResponse {
  const maxItems =
    req.duration_minutes === 10
      ? 3
      : req.duration_minutes === 20
        ? 4
        : req.duration_minutes === 30
          ? 5
          : 6;
  const sets = req.duration_minutes >= 30 ? 3 : 2;
  const repMin = req.goal === 'strength' ? 6 : 8;
  const repMax = req.goal === 'strength' ? 10 : 12;

  const days: ApiPlanDay[] = [];
  for (let d = 0; d < req.days_per_week; d += 1) {
    const items: ApiPlanItem[] = [];
    for (let i = 0; i < Math.min(maxItems, req.allowed_exercise_ids.length); i += 1) {
      const idx = (d + i) % req.allowed_exercise_ids.length;
      const exerciseId = req.allowed_exercise_ids[idx];
      if (!exerciseId) continue;
      items.push({ exerciseId, sets, repMin, repMax });
    }

    while (items.length > 1 && estimateDayMinutes(items) > req.duration_minutes) {
      const last = items[items.length - 1];
      if (last && last.sets > 1) {
        last.sets -= 1;
      } else {
        items.pop();
      }
    }

    days.push({
      title: `Full Body ${String.fromCharCode(65 + d)}`,
      items,
    });
  }

  return {
    days,
    reason: `Standard plan generated with deterministic rules for your ${req.days_per_week}-day ${req.environment} schedule.`,
    source: 'rules',
    fallbackUsed: true,
    errorCode,
  };
}
