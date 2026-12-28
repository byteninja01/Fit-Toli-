import type { ToliNudgeRecord, ToliOverview } from './types';

const KEYS = {
  activeSquadId: 'fittoli:v1:toli_id',
  activeSquadCode: 'fittoli:v1:toli_invite_code',
  activeSquadCache: 'fittoli:v1:toli_overview',
  lastAnimatedSteps: 'fittoli:v1:toli_last_animated_steps',
  cheeredSessions: 'fittoli:v1:toli_cheered_sessions',
  nudgeOptIn: 'fittoli:v1:toli_nudge_opt_in',
  sentNudges: 'fittoli:v1:toli_sent_nudges',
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
    // Ignore storage quota errors safely.
  }
}

function removeKey(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage errors.
  }
}

export function getActiveSquadId(): string | null {
  return readJson<string>(KEYS.activeSquadId);
}

export function setActiveSquadMeta(squadId: string, inviteCode?: string): void {
  writeJson(KEYS.activeSquadId, squadId);
  if (inviteCode) {
    writeJson(KEYS.activeSquadCode, inviteCode);
  }
}

export function getStoredInviteCode(): string | null {
  return readJson<string>(KEYS.activeSquadCode);
}

export function getCachedToliOverview(): ToliOverview | null {
  return readJson<ToliOverview>(KEYS.activeSquadCache);
}

export function saveCachedToliOverview(overview: ToliOverview | null): void {
  if (!overview) {
    removeKey(KEYS.activeSquadCache);
    return;
  }
  writeJson(KEYS.activeSquadCache, overview);
}

export function getLastAnimatedSteps(): number {
  return readJson<number>(KEYS.lastAnimatedSteps) ?? 0;
}

export function setLastAnimatedSteps(steps: number): void {
  writeJson(KEYS.lastAnimatedSteps, steps);
}

export function getCheeredSessionIds(): string[] {
  return readJson<string[]>(KEYS.cheeredSessions) ?? [];
}

export function markSessionCheered(sessionId: string): void {
  const existing = getCheeredSessionIds();
  if (!existing.includes(sessionId)) {
    writeJson(KEYS.cheeredSessions, [...existing, sessionId]);
  }
}

/** FR-076: Opt-in nudge preference (OFF by default). */
export function getNudgeOptIn(): boolean {
  return readJson<boolean>(KEYS.nudgeOptIn) ?? false;
}

export function setNudgeOptIn(enabled: boolean): void {
  writeJson(KEYS.nudgeOptIn, enabled);
}

function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getSentNudgesToday(): ToliNudgeRecord[] {
  const today = getTodayDateString();
  const all = readJson<ToliNudgeRecord[]>(KEYS.sentNudges) ?? [];
  return all.filter((item) => item.date === today);
}

export function canSendNudgeToMemberToday(memberId: string): boolean {
  const sentToday = getSentNudgesToday();
  return !sentToday.some((item) => item.toMemberId === memberId);
}

export function recordSentNudge(toMemberId: string, message: string): void {
  const today = getTodayDateString();
  const existing = readJson<ToliNudgeRecord[]>(KEYS.sentNudges) ?? [];
  // Keep only today's nudges to minimize stored data
  const todayOnly = existing.filter((item) => item.date === today);
  if (todayOnly.some((item) => item.toMemberId === toMemberId)) return;
  writeJson(KEYS.sentNudges, [
    ...todayOnly,
    { toMemberId, date: today, message },
  ]);
}

export function clearToliStorage(): void {
  removeKey(KEYS.activeSquadId);
  removeKey(KEYS.activeSquadCode);
  removeKey(KEYS.activeSquadCache);
  removeKey(KEYS.lastAnimatedSteps);
}
