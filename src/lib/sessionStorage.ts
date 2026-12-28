import type {
  ActiveSessionState,
  CompletedSessionRecord,
  ProgressionSuggestion,
} from './types';

const KEYS = {
  activeSession: 'fittoli:v1:active_session',
  completedSessions: 'fittoli:v1:completed_sessions',
  skippedDates: 'fittoli:v1:skipped_dates',
  suggestions: 'fittoli:v1:progression_suggestions',
  lastSummary: 'fittoli:v1:last_summary',
} as const;

function readJson<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota issues safely.
  }
}

function removeKey(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage errors.
  }
}

export function getActiveSession(): ActiveSessionState | null {
  return readJson<ActiveSessionState>(KEYS.activeSession);
}

export function saveActiveSession(session: ActiveSessionState | null): void {
  if (!session) {
    removeKey(KEYS.activeSession);
    return;
  }
  writeJson(KEYS.activeSession, session);
}

export function getCompletedSessions(): CompletedSessionRecord[] {
  return readJson<CompletedSessionRecord[]>(KEYS.completedSessions) ?? [];
}

export function addCompletedSession(record: CompletedSessionRecord): void {
  const existing = getCompletedSessions();
  // Idempotent guard: never store the same session ID twice
  const filtered = existing.filter((s) => s.id !== record.id);
  writeJson(KEYS.completedSessions, [record, ...filtered]);
}

export function updateCompletedSessionEffort(
  sessionId: string,
  effort: CompletedSessionRecord['effort'],
): void {
  const existing = getCompletedSessions();
  const next = existing.map((s) => (s.id === sessionId ? { ...s, effort } : s));
  writeJson(KEYS.completedSessions, next);
}

export function getLastSummarySession(): CompletedSessionRecord | null {
  return readJson<CompletedSessionRecord>(KEYS.lastSummary);
}

export function setLastSummarySession(record: CompletedSessionRecord | null): void {
  if (!record) {
    removeKey(KEYS.lastSummary);
    return;
  }
  writeJson(KEYS.lastSummary, record);
}

export function markTodaySkipped(): void {
  const today = new Date().toISOString().slice(0, 10);
  const existing = readJson<string[]>(KEYS.skippedDates) ?? [];
  if (!existing.includes(today)) {
    writeJson(KEYS.skippedDates, [...existing, today]);
  }
}

export function isTodaySkipped(): boolean {
  const today = new Date().toISOString().slice(0, 10);
  const existing = readJson<string[]>(KEYS.skippedDates) ?? [];
  return existing.includes(today);
}

export function getPendingSuggestions(): ProgressionSuggestion[] {
  return readJson<ProgressionSuggestion[]>(KEYS.suggestions) ?? [];
}

export function savePendingSuggestions(items: ProgressionSuggestion[]): void {
  writeJson(KEYS.suggestions, items);
}

/**
 * Returns local start-of-week (Monday 00:00) timestamp in ms (FR-040 / FR-082).
 */
export function getLocalWeekStartMs(now: Date = new Date()): number {
  const d = new Date(now);
  const day = d.getDay(); // 0 = Sun, 1 = Mon, ...
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export function countSessionsThisWeek(sessions: CompletedSessionRecord[]): number {
  const weekStart = getLocalWeekStartMs();
  return sessions.filter((s) => new Date(s.endedAt).getTime() >= weekStart).length;
}

/**
 * Prefill reps and weight from the most recent completed log for an exercise (FR-041).
 */
export function getLastLoggedValuesForExercise(
  exerciseId: string,
  sessions: CompletedSessionRecord[],
): { reps: number; weight: number | null } | null {
  for (const session of sessions) {
    const match = [...session.loggedSets]
      .reverse()
      .find((set) => set.exerciseId === exerciseId && set.completed);
    if (match) {
      return { reps: match.reps, weight: match.weight };
    }
  }
  return null;
}

export function clearAllSessionStorage(): void {
  Object.values(KEYS).forEach(removeKey);
}
