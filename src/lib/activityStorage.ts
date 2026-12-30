import type {
  ActivityLogEntry,
  EventRegistration,
  EventRole,
  ReminderPreference,
} from './types';

const ACTIVITY_KEYS = {
  logs: 'fittoli:v1:activities',
  events: 'fittoli:v1:event_registrations',
  reminder: 'fittoli:v1:reminder_pref',
} as const;

function safeRead<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function safeWrite(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota or private-mode restrictions safely.
  }
}

function safeRemove(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage access errors.
  }
}

// --- Multi-sport Activity Logs (gym, badminton, cricket, running, etc.) ---

export function getActivityLogs(): ActivityLogEntry[] {
  const list = safeRead<ActivityLogEntry[]>(ACTIVITY_KEYS.logs);
  if (!Array.isArray(list)) return [];
  return [...list].sort(
    (a, b) => new Date(b.loggedAt).getTime() - new Date(a.loggedAt).getTime(),
  );
}

export function addActivityLog(
  input: Omit<ActivityLogEntry, 'id' | 'loggedAt'>,
): ActivityLogEntry {
  const entry: ActivityLogEntry = {
    ...input,
    id:
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `act-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    loggedAt: new Date().toISOString(),
  };
  const next = [entry, ...getActivityLogs()];
  safeWrite(ACTIVITY_KEYS.logs, next);
  return entry;
}

export function deleteActivityLog(id: string): ActivityLogEntry[] {
  const next = getActivityLogs().filter((item) => item.id !== id);
  safeWrite(ACTIVITY_KEYS.logs, next);
  return next;
}

export function getActivityBreakdown(logs: ActivityLogEntry[]): Array<{
  sport: ActivityLogEntry['sport'];
  sessions: number;
  totalMinutes: number;
}> {
  const map = new Map<
    ActivityLogEntry['sport'],
    { sessions: number; totalMinutes: number }
  >();
  for (const log of logs) {
    const prev = map.get(log.sport) ?? { sessions: 0, totalMinutes: 0 };
    map.set(log.sport, {
      sessions: prev.sessions + 1,
      totalMinutes: prev.totalMinutes + log.durationMinutes,
    });
  }
  return Array.from(map.entries())
    .map(([sport, stats]) => ({ sport, ...stats }))
    .sort((a, b) => b.totalMinutes - a.totalMinutes);
}

// --- Community Event Registrations & Certificates ---

export function getEventRegistrations(): EventRegistration[] {
  const list = safeRead<EventRegistration[]>(ACTIVITY_KEYS.events);
  return Array.isArray(list) ? list : [];
}

export function upsertEventRegistration(
  eventId: string,
  role: EventRole,
): EventRegistration[] {
  const existing = getEventRegistrations();
  const now = new Date().toISOString();
  const match = existing.find((item) => item.eventId === eventId);
  const next = match
    ? existing.map((item) =>
        item.eventId === eventId ? { ...item, role } : item,
      )
    : [
        ...existing,
        {
          eventId,
          role,
          joinedAt: now,
          checkedInAt: null,
          certificateIssuedAt: null,
        },
      ];
  safeWrite(ACTIVITY_KEYS.events, next);
  return next;
}

export function checkInEventAndIssueCertificate(
  eventId: string,
): EventRegistration[] {
  const now = new Date().toISOString();
  const next = getEventRegistrations().map((item) =>
    item.eventId === eventId
      ? {
          ...item,
          checkedInAt: item.checkedInAt ?? now,
          certificateIssuedAt: item.certificateIssuedAt ?? now,
        }
      : item,
  );
  safeWrite(ACTIVITY_KEYS.events, next);
  return next;
}

export function leaveEventRegistration(eventId: string): EventRegistration[] {
  const next = getEventRegistrations().filter((item) => item.eventId !== eventId);
  safeWrite(ACTIVITY_KEYS.events, next);
  return next;
}

export function getEventStats(regs: EventRegistration[]): {
  joined: number;
  organised: number;
  certificates: number;
} {
  return {
    joined: regs.length,
    organised: regs.filter((r) => r.role === 'organiser').length,
    certificates: regs.filter((r) => Boolean(r.certificateIssuedAt)).length,
  };
}

// --- Opt-in Daily Workout Reminder Preference ---

const DEFAULT_REMINDER: ReminderPreference = {
  enabled: false,
  timeHHMM: '07:00',
  label: 'Morning movement check-in',
};

export function getReminderPreference(): ReminderPreference {
  return safeRead<ReminderPreference>(ACTIVITY_KEYS.reminder) ?? DEFAULT_REMINDER;
}

export function saveReminderPreference(pref: ReminderPreference): void {
  safeWrite(ACTIVITY_KEYS.reminder, pref);
}

export function clearActivityStorage(): void {
  Object.values(ACTIVITY_KEYS).forEach(safeRemove);
}
