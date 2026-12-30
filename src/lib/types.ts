export type AvatarLogoId =
  | 'flame'
  | 'dumbbell'
  | 'zap'
  | 'footprints'
  | 'trophy'
  | 'heart_pulse'
  | 'wind'
  | 'mountain';

export type SportInterestId =
  | 'gym'
  | 'running'
  | 'badminton'
  | 'cricket'
  | 'walking'
  | 'cycling'
  | 'football'
  | 'yoga'
  | 'swimming'
  | 'home_workout';

export interface UserProfile {
  id: string;
  nickname: string;
  avatar_colour: string;
  /** Optional chosen emblem shown inside the avatar circle (defaults to initial letter). */
  avatar_logo?: AvatarLogoId;
  /** Optional non-PII fitness & sport interests chosen during setup. */
  interests?: SportInterestId[];
  adult_confirmed: true;
  safety_notice_seen_at: string;
  created_at: string;
  updated_at: string;
  /** 'supabase' when backed by anonymous auth, 'local' when offline/unconfigured. */
  identity_source: 'supabase' | 'local';
}

export type GoalOption =
  | 'general_fitness'
  | 'strength'
  | 'build_routine'
  | 'stay_active';

export type ExperienceOption = 'never' | 'some';
export type DaysPerWeekOption = 2 | 3 | 4;
export type DurationMinutesOption = 10 | 20 | 30 | 45;
export type EnvironmentOption = 'home' | 'gym';

export type EquipmentOption =
  | 'bodyweight'
  | 'dumbbells'
  | 'resistance_band'
  | 'cable'
  | 'machine';

export type MovementPattern =
  | 'squat'
  | 'hinge'
  | 'push'
  | 'pull'
  | 'core'
  | 'carry'
  | 'walking'
  | 'mobility';

export interface UserPreferences {
  goal: GoalOption;
  experience: ExperienceOption;
  daysPerWeek: DaysPerWeekOption;
  durationMinutes: DurationMinutesOption;
  environment: EnvironmentOption;
  equipment: EquipmentOption[];
  interests?: SportInterestId[];
  planningNote?: string;
  updatedAt: string;
}

export interface Exercise {
  id: string;
  name: string;
  movementPattern: MovementPattern;
  equipment: EquipmentOption[];
  environments: EnvironmentOption[];
  targetArea: string;
  level: 'beginner' | 'intermediate';
  cues: string[];
  restSeconds: number;
  image: string;
  source: string;
}

export interface PlanItem {
  exerciseId: string;
  sets: number;
  repMin: number;
  repMax: number;
}

export interface PlanDay {
  dayNumber: number;
  title: string;
  estimatedMinutes: number;
  items: PlanItem[];
}

export interface WorkoutPlan {
  id: string;
  version: number;
  source: 'rules' | 'ai';
  reason: string;
  days: PlanDay[];
  createdAt: string;
  acceptedAt: string | null;
}

export type SyncEntity =
  | 'profile'
  | 'preferences'
  | 'plan'
  | 'session'
  | 'set_log'
  | 'trail_event'
  | 'cheer';

export type SyncAction = 'upsert' | 'insert' | 'delete' | 'rpc';

export interface SyncQueueItem {
  /** Idempotency key — retries with the same key never create duplicates (NFR-015). */
  clientMutationId: string;
  entity: SyncEntity;
  action: SyncAction;
  payload: Record<string, unknown>;
  attempts: number;
  createdAt: string;
  nextRetryAt: string;
  lastError?: string;
}

export interface DemoSquadMember {
  id: string;
  nickname: string;
  avatarColour: string;
  trailSteps: number;
  lastSessionLabel: string;
  isSample: true;
}

export type ReadinessOption = 'ready' | 'normal' | 'tired';
export type EffortOption = 'easy' | 'ok' | 'hard';
export type SessionMode = 'normal' | 'reduced_sets' | 'short_10m';

export interface LoggedSet {
  /** Unique deterministic key: `${sessionId}:${exerciseId}:${setNo}` (NFR-015). */
  setKey: string;
  exerciseId: string;
  setNo: number;
  planned: boolean;
  completed: boolean;
  reps: number;
  weight: number | null;
  completedAt: string;
}

export interface ActiveSessionState {
  id: string;
  planId: string;
  planVersion: number;
  dayIndex: number;
  dayTitle: string;
  readiness: ReadinessOption;
  mode: SessionMode;
  isShort: boolean;
  startedAt: string;
  currentExerciseIndex: number;
  items: PlanItem[];
  loggedSets: LoggedSet[];
  status: 'in_progress' | 'completed';
  endedAt: string | null;
  durationSeconds: number | null;
  effort: EffortOption | null;
  summaryShown?: boolean;
}

export interface CompletedSessionRecord {
  id: string;
  planId: string;
  planVersion: number;
  dayIndex: number;
  dayTitle: string;
  readiness: ReadinessOption;
  effort: EffortOption | null;
  isShort: boolean;
  startedAt: string;
  endedAt: string;
  durationSeconds: number;
  plannedSetsCompleted: number;
  extraSetsCompleted: number;
  loggedSets: LoggedSet[];
}

export interface ProgressionSuggestion {
  id: string;
  exerciseId: string;
  exerciseName: string;
  kind: 'add_reps' | 'add_load' | 'hold';
  message: string;
  proposedRepMin?: number;
  proposedRepMax?: number;
  createdAt: string;
}

export interface DemoSquad {
  name: string;
  checkpointTarget: number;
  isSample: true;
  members: DemoSquadMember[];
}

export interface ToliMemberOverview {
  id: string;
  nickname: string;
  avatarColour: string;
  joinedAt: string;
  lastSessionDate: string | null;
  trailSteps: number;
  /** Weekly % of the member's own accepted plan (0-100), not absolute volume (FR-075). */
  weeklyPlanPercent: number;
  /** Optional latest session id available for cheering (FR-074). */
  latestSessionId?: string;
}

export interface ToliOverview {
  squadId: string;
  name: string;
  totalSteps: number;
  pastMemberSteps: number;
  members: ToliMemberOverview[];
  /** Invite code is only kept locally by the creator for sharing. */
  inviteCode?: string;
  source: 'supabase' | 'local';
  updatedAt: string;
}

export interface ToliNudgeRecord {
  toMemberId: string;
  date: string; // YYYY-MM-DD local
  message: string;
}

export interface ActivityLogEntry {
  id: string;
  sport: SportInterestId;
  title: string;
  durationMinutes: number;
  effort: EffortOption;
  note?: string;
  loggedAt: string;
}

export type EventRole = 'participant' | 'organiser';

export interface CommunityEvent {
  id: string;
  title: string;
  category: SportInterestId;
  scheduleLabel: string;
  broadArea: string;
  description: string;
  sponsorPreview?: string;
  perkLabel?: string;
  distanceOrFormat?: string;
  spotsTaken: number;
  spotsMax: number;
  certificateTitle: string;
  isSample: true;
}

export interface EventRegistration {
  eventId: string;
  role: EventRole;
  joinedAt: string;
  checkedInAt: string | null;
  certificateIssuedAt: string | null;
}

export interface ReminderPreference {
  enabled: boolean;
  timeHHMM: string;
  label: string;
}
