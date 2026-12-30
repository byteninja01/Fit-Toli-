import { clearActivityStorage } from './activityStorage';
import { clearAllSessionStorage } from './sessionStorage';
import { clearToliStorage } from './toliStorage';
import {
  getOrCreateLocalAnonId,
  getStoredProfile,
  resetLocalData,
  setStoredProfile,
} from './storage';
import { ensureAnonymousSession, supabase } from './supabase';
import { enqueueSyncMutation, flushSyncQueue } from './syncQueue';
import type { AvatarLogoId, SportInterestId, UserProfile } from './types';

/** Curated accessible avatar colours (FR-002 — no photo upload needed). */
export const AVATAR_COLOURS = [
  { name: 'Lime', hex: '#B7FF00' },
  { name: 'Mint', hex: '#34D399' },
  { name: 'Sky', hex: '#60A5FA' },
  { name: 'Amber', hex: '#FBBF24' },
  { name: 'Coral', hex: '#FB7185' },
  { name: 'Lavender', hex: '#A78BFA' },
] as const;

/** Curated avatar emblems so users can pick a fitness logo alongside their colour. */
export const AVATAR_LOGOS: ReadonlyArray<{ id: AvatarLogoId; label: string }> = [
  { id: 'flame', label: 'Flame' },
  { id: 'dumbbell', label: 'Lift' },
  { id: 'zap', label: 'Spark' },
  { id: 'footprints', label: 'Trail' },
  { id: 'trophy', label: 'Champ' },
  { id: 'heart_pulse', label: 'Cardio' },
  { id: 'wind', label: 'Runner' },
  { id: 'mountain', label: 'Peak' },
] as const;

/** Non-PII multi-choice fitness & sport interests. */
export const SPORT_INTERESTS: ReadonlyArray<{
  id: SportInterestId;
  label: string;
  emoji: string;
}> = [
  { id: 'gym', label: 'Gym & Lifting', emoji: '🏋️' },
  { id: 'running', label: 'Running', emoji: '🏃' },
  { id: 'badminton', label: 'Badminton', emoji: '🏸' },
  { id: 'cricket', label: 'Cricket', emoji: '🏏' },
  { id: 'walking', label: 'Walking', emoji: '🚶' },
  { id: 'cycling', label: 'Cycling', emoji: '🚴' },
  { id: 'football', label: 'Football', emoji: '⚽' },
  { id: 'yoga', label: 'Yoga & Mobility', emoji: '🧘' },
  { id: 'swimming', label: 'Swimming', emoji: '🏊' },
  { id: 'home_workout', label: 'Home Workout', emoji: '💪' },
] as const;

export function getSportLabel(id: SportInterestId): string {
  return SPORT_INTERESTS.find((s) => s.id === id)?.label ?? id;
}

export function getSportEmoji(id: SportInterestId): string {
  return SPORT_INTERESTS.find((s) => s.id === id)?.emoji ?? '✨';
}

export function validateNickname(raw: string): string | null {
  const trimmed = raw.trim();
  if (trimmed.length < 1) return 'Pick a short nickname to continue.';
  if (trimmed.length > 30) return 'Keep your nickname to 30 characters or fewer.';
  return null;
}

/**
 * FR-001 to FR-004: Create anonymous profile (nickname + avatar colour + 18+ confirmation).
 * Persists locally immediately and queues an idempotent Supabase sync.
 */
export async function saveOnboardingProfile(input: {
  nickname: string;
  avatarColour: string;
  avatarLogo?: AvatarLogoId;
  interests?: SportInterestId[];
  adultConfirmed: boolean;
}): Promise<UserProfile> {
  const nicknameError = validateNickname(input.nickname);
  if (nicknameError) {
    throw new Error(nicknameError);
  }
  if (!input.adultConfirmed) {
    throw new Error('Please confirm you are 18 or older to use FitToli.');
  }

  const remoteUid = await ensureAnonymousSession();
  const id = remoteUid ?? getOrCreateLocalAnonId();
  const now = new Date().toISOString();

  const profile: UserProfile = {
    id,
    nickname: input.nickname.trim(),
    avatar_colour: input.avatarColour,
    avatar_logo: input.avatarLogo,
    interests: input.interests,
    adult_confirmed: true,
    safety_notice_seen_at: now,
    created_at: getStoredProfile()?.created_at ?? now,
    updated_at: now,
    identity_source: remoteUid ? 'supabase' : 'local',
  };

  setStoredProfile(profile);

  enqueueSyncMutation({
    clientMutationId: `profile:${profile.id}`,
    entity: 'profile',
    action: 'upsert',
    payload: {
      nickname: profile.nickname,
      avatar_colour: profile.avatar_colour,
      adult_confirmed: true,
      safety_notice_seen_at: profile.safety_notice_seen_at,
    },
  });

  // Best-effort flush; stays queued safely if offline or Supabase isn't configured yet.
  void flushSyncQueue();

  return profile;
}

/** Update optional local identity preferences (logo emblem & sport interests). */
export function updateProfileIdentity(updates: {
  avatar_logo?: AvatarLogoId;
  avatar_colour?: string;
  interests?: SportInterestId[];
}): UserProfile | null {
  const current = getStoredProfile();
  if (!current) return null;
  const updated: UserProfile = {
    ...current,
    ...updates,
    updated_at: new Date().toISOString(),
  };
  setStoredProfile(updated);
  return updated;
}

/**
 * FR-005: Reset current user's data.
 * If connected to Supabase, calls reset_my_data() so Trail steps remain anonymized.
 */
export async function resetAllUserData(): Promise<void> {
  if (supabase) {
    try {
      await supabase.rpc('reset_my_data');
      await supabase.auth.signOut();
    } catch {
      // Still clear local data if remote is unreachable.
    }
  }
  resetLocalData();
  clearAllSessionStorage();
  clearToliStorage();
  clearActivityStorage();
}
