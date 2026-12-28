import type {
  SyncQueueItem,
  UserPreferences,
  UserProfile,
  WorkoutPlan,
} from './types';

const STORAGE_KEYS = {
  profile: 'fittoli:v1:profile',
  preferences: 'fittoli:v1:preferences',
  draftPlan: 'fittoli:v1:draft_plan',
  activePlan: 'fittoli:v1:active_plan',
  localAnonId: 'fittoli:v1:local_anon_id',
  syncQueue: 'fittoli:v1:sync_queue',
  activeSession: 'fittoli:v1:active_session',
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
    // Ignore quota or private-mode restrictions without crashing the UI.
  }
}

function safeRemove(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage access errors.
  }
}

export function getStoredProfile(): UserProfile | null {
  return safeRead<UserProfile>(STORAGE_KEYS.profile);
}

export function setStoredProfile(profile: UserProfile): void {
  safeWrite(STORAGE_KEYS.profile, profile);
}

export function getStoredPreferences(): UserPreferences | null {
  return safeRead<UserPreferences>(STORAGE_KEYS.preferences);
}

export function setStoredPreferences(preferences: UserPreferences): void {
  safeWrite(STORAGE_KEYS.preferences, preferences);
}

export function getStoredDraftPlan(): WorkoutPlan | null {
  return safeRead<WorkoutPlan>(STORAGE_KEYS.draftPlan);
}

export function setStoredDraftPlan(plan: WorkoutPlan | null): void {
  if (plan === null) {
    safeRemove(STORAGE_KEYS.draftPlan);
    return;
  }
  safeWrite(STORAGE_KEYS.draftPlan, plan);
}

export function getStoredActivePlan(): WorkoutPlan | null {
  return safeRead<WorkoutPlan>(STORAGE_KEYS.activePlan);
}

export function setStoredActivePlan(plan: WorkoutPlan): void {
  safeWrite(STORAGE_KEYS.activePlan, plan);
}

export function getOrCreateLocalAnonId(): string {
  const existing = safeRead<string>(STORAGE_KEYS.localAnonId);
  if (existing) return existing;

  const generated =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `local-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

  safeWrite(STORAGE_KEYS.localAnonId, generated);
  return generated;
}

export function getSyncQueue(): SyncQueueItem[] {
  return safeRead<SyncQueueItem[]>(STORAGE_KEYS.syncQueue) ?? [];
}

export function setSyncQueue(items: SyncQueueItem[]): void {
  safeWrite(STORAGE_KEYS.syncQueue, items);
}

/**
 * FR-005: Remove all locally stored FitToli records for the current anonymous user.
 */
export function resetLocalData(): void {
  Object.values(STORAGE_KEYS).forEach(safeRemove);
}
