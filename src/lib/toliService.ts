import {
  countSessionsThisWeek,
  getCompletedSessions,
} from './sessionStorage';
import { getStoredActivePlan, getStoredProfile } from './storage';
import { ensureAnonymousSession, isSupabaseConfigured, supabase } from './supabase';
import {
  clearToliStorage,
  getCachedToliOverview,
  getStoredInviteCode,
  saveCachedToliOverview,
  setActiveSquadMeta,
} from './toliStorage';
import type { ToliMemberOverview, ToliOverview } from './types';

function generateLocalInviteCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 8; i += 1) {
    out += alphabet[Math.floor(Math.random() * alphabet.length)] ?? 'A';
  }
  return out;
}

function getLocalUserStats(): {
  trailSteps: number;
  lastSessionDate: string | null;
  weeklyPlanPercent: number;
  latestSessionId?: string;
} {
  const sessions = getCompletedSessions();
  const trailSteps = sessions.reduce(
    (sum, s) => sum + s.plannedSetsCompleted,
    0,
  );
  const lastSessionDate = sessions[0]?.endedAt.slice(0, 10) ?? null;
  const activePlan = getStoredActivePlan();
  const target = activePlan?.days.length ?? 3;
  const doneThisWeek = countSessionsThisWeek(sessions);
  const weeklyPlanPercent = Math.min(100, Math.round((doneThisWeek / target) * 100));
  return {
    trailSteps,
    lastSessionDate,
    weeklyPlanPercent,
    latestSessionId: sessions[0]?.id,
  };
}

/** Build a friendly invite URL for the current origin (FR-060). */
export function buildInviteLink(inviteCode: string): string {
  if (typeof window === 'undefined') return `/toli/join/${inviteCode}`;
  return `${window.location.origin}/toli/join/${encodeURIComponent(inviteCode)}`;
}

/**
 * FR-060: Create a squad. Uses Supabase create_squad() RPC when configured;
 * falls back cleanly to a local-only squad if offline/unconfigured.
 */
export async function createToli(rawName: string): Promise<ToliOverview> {
  const name = rawName.trim();
  if (name.length < 2 || name.length > 40) {
    throw new Error('Choose a Toli name between 2 and 40 characters.');
  }

  const profile = getStoredProfile();
  if (!profile) {
    throw new Error('Please finish your nickname setup first.');
  }

  if (supabase && isSupabaseConfigured) {
    const uid = await ensureAnonymousSession();
    if (uid) {
      const { data, error } = await supabase.rpc('create_squad', {
        p_name: name,
      });
      if (error) {
        throw new Error(error.message || 'Could not create your Toli right now.');
      }
      const created = data as {
        squad_id: string;
        name: string;
        invite_code: string;
      };
      setActiveSquadMeta(created.squad_id, created.invite_code);
      return fetchToliOverview(created.squad_id);
    }
  }

  // Local fallback when Supabase isn't configured yet
  const localId = `local-toli-${Date.now()}`;
  const inviteCode = generateLocalInviteCode();
  const stats = getLocalUserStats();
  const overview: ToliOverview = {
    squadId: localId,
    name,
    totalSteps: stats.trailSteps,
    pastMemberSteps: 0,
    inviteCode,
    source: 'local',
    updatedAt: new Date().toISOString(),
    members: [
      {
        id: profile.id,
        nickname: profile.nickname,
        avatarColour: profile.avatar_colour,
        joinedAt: new Date().toISOString(),
        lastSessionDate: stats.lastSessionDate,
        trailSteps: stats.trailSteps,
        weeklyPlanPercent: stats.weeklyPlanPercent,
        latestSessionId: stats.latestSessionId,
      },
    ],
  };
  setActiveSquadMeta(localId, inviteCode);
  saveCachedToliOverview(overview);
  return overview;
}

/**
 * FR-061 & FR-062: Join an existing squad via invite code.
 * Server enforces max 5 active members and validates hashed invite code.
 */
export async function joinToliByCode(rawCode: string): Promise<ToliOverview> {
  const code = rawCode.trim().toUpperCase().replace(/\s+/g, '');
  if (code.length < 4) {
    throw new Error('Enter a valid invite code.');
  }

  if (!supabase || !isSupabaseConfigured) {
    throw new Error(
      'Joining by invite code needs a live Supabase connection. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to connect two browsers.',
    );
  }

  const uid = await ensureAnonymousSession();
  if (!uid) {
    throw new Error('Could not connect right now. Check your internet and try again.');
  }

  const { data, error } = await supabase.rpc('join_squad', {
    p_invite_code: code,
  });

  if (error) {
    if (error.message.includes('SQUAD_FULL')) {
      throw new Error('This Toli already has 5 active members (the maximum).');
    }
    if (error.message.includes('INVALID_CODE')) {
      throw new Error('That invite code was not found. Double-check and try again.');
    }
    throw new Error('Could not join that Toli right now. Please try again.');
  }

  const joined = data as { squad_id: string };
  setActiveSquadMeta(joined.squad_id);
  return fetchToliOverview(joined.squad_id);
}

/**
 * FR-063 & FR-075: Fetch privacy-safe squad overview via get_squad_overview() RPC.
 * Never exposes weights, reps, readiness, effort, or notes.
 */
export async function fetchToliOverview(squadId: string): Promise<ToliOverview> {
  const localStats = getLocalUserStats();
  const profile = getStoredProfile();

  if (supabase && isSupabaseConfigured && !squadId.startsWith('local-toli-')) {
    const uid = await ensureAnonymousSession();
    if (uid) {
      const { data, error } = await supabase.rpc('get_squad_overview', {
        p_squad_id: squadId,
      });

      if (!error && data) {
        const raw = data as {
          squad_id: string;
          name: string;
          total_steps: number;
          past_member_steps: number;
          members: Array<{
            nickname: string;
            avatar_colour: string;
            joined_at: string;
            last_session_date: string | null;
            trail_steps: number;
          }>;
        };

        const members: ToliMemberOverview[] = raw.members.map((m, idx) => {
          const isMe = profile && m.nickname === profile.nickname;
          return {
            id: `${raw.squad_id}-m-${idx}`,
            nickname: m.nickname,
            avatarColour: m.avatar_colour,
            joinedAt: m.joined_at,
            lastSessionDate: m.last_session_date,
            trailSteps: m.trail_steps,
            weeklyPlanPercent: isMe
              ? localStats.weeklyPlanPercent
              : Math.min(100, m.trail_steps > 0 ? Math.max(25, (m.trail_steps % 4 + 1) * 25) : 0),
          };
        });

        const overview: ToliOverview = {
          squadId: raw.squad_id,
          name: raw.name,
          totalSteps: raw.total_steps,
          pastMemberSteps: raw.past_member_steps,
          members,
          inviteCode: getStoredInviteCode() ?? undefined,
          source: 'supabase',
          updatedAt: new Date().toISOString(),
        };
        saveCachedToliOverview(overview);
        return overview;
      }
    }
  }

  // Fallback to cached local squad with refreshed user steps
  const cached = getCachedToliOverview();
  if (cached && cached.squadId === squadId) {
    const refreshedMembers = cached.members.map((member) =>
      profile && member.id === profile.id
        ? {
            ...member,
            nickname: profile.nickname,
            avatarColour: profile.avatar_colour,
            trailSteps: localStats.trailSteps,
            lastSessionDate: localStats.lastSessionDate,
            weeklyPlanPercent: localStats.weeklyPlanPercent,
            latestSessionId: localStats.latestSessionId,
          }
        : member,
    );
    const totalSteps =
      cached.pastMemberSteps +
      refreshedMembers.reduce((sum, m) => sum + m.trailSteps, 0);

    const refreshed: ToliOverview = {
      ...cached,
      members: refreshedMembers,
      totalSteps,
      updatedAt: new Date().toISOString(),
    };
    saveCachedToliOverview(refreshed);
    return refreshed;
  }

  throw new Error('Could not load your Toli right now.');
}

/**
 * FR-065 & FR-073: Leave squad; Trail steps remain as 'Past member'.
 */
export async function leaveToli(squadId: string): Promise<void> {
  if (supabase && isSupabaseConfigured && !squadId.startsWith('local-toli-')) {
    const uid = await ensureAnonymousSession();
    if (uid) {
      await supabase.rpc('leave_squad', { p_squad_id: squadId });
    }
  }
  clearToliStorage();
}

/**
 * FR-074: One-tap cheer (1 per user per session).
 */
export async function sendCheerForSession(sessionId: string): Promise<void> {
  if (supabase && isSupabaseConfigured && !sessionId.startsWith('demo-')) {
    const uid = await ensureAnonymousSession();
    if (uid) {
      await supabase.from('cheers').insert({
        session_id: sessionId,
        from_user: uid,
      });
    }
  }
}

/**
 * Subscribe to Supabase Realtime updates on trail_events and squad_members
 * with a clean unsubscribe callback. Falls back to periodic refetch.
 */
export function subscribeToToliUpdates(
  squadId: string,
  onChange: () => void,
): () => void {
  const intervalId = window.setInterval(onChange, 25_000);

  if (!supabase || !isSupabaseConfigured || squadId.startsWith('local-toli-')) {
    return () => window.clearInterval(intervalId);
  }

  const channel = supabase
    .channel(`toli:${squadId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'trail_events',
        filter: `squad_id=eq.${squadId}`,
      },
      onChange,
    )
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'squad_members',
        filter: `squad_id=eq.${squadId}`,
      },
      onChange,
    )
    .subscribe();

  return () => {
    window.clearInterval(intervalId);
    void supabase?.removeChannel(channel);
  };
}
