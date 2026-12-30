import { clearActivityStorage } from './activityStorage';
import { EXERCISES } from './exercises';
import { generateRulesPlan } from './rules';
import {
  clearAllSessionStorage,
  saveActiveSession,
  savePendingSuggestions,
} from './sessionStorage';
import {
  resetLocalData,
  setStoredActivePlan,
  setStoredDraftPlan,
  setStoredPreferences,
  setStoredProfile,
} from './storage';
import {
  clearToliStorage,
  saveCachedToliOverview,
  setActiveSquadMeta,
  setLastAnimatedSteps,
} from './toliStorage';
import type {
  ActivityLogEntry,
  CompletedSessionRecord,
  EventRegistration,
  ProgressionSuggestion,
  ReminderPreference,
  ToliOverview,
  UserPreferences,
  UserProfile,
} from './types';

const DEMO_FLAG_KEY = 'fittoli:v1:is_demo_mode';

export function isDemoMode(): boolean {
  try {
    return window.localStorage.getItem(DEMO_FLAG_KEY) === 'true';
  } catch {
    return false;
  }
}

/**
 * Loads a cohesive, clearly labelled sample dataset so an evaluator can walk
 * interactively through Plan -> Session -> Toli Trail -> Me -> Share Card.
 * Never mixed with real user data; cleared completely by exitDemoMode().
 */
export function enterDemoMode(): UserProfile {
  const now = new Date();
  const daysAgoIso = (days: number) => {
    const d = new Date(now);
    d.setDate(now.getDate() - days);
    return d.toISOString();
  };

  const demoProfile: UserProfile = {
    id: 'demo-user-local',
    nickname: 'byteninja01',
    avatar_colour: '#B7FF00',
    avatar_logo: 'flame',
    interests: ['gym', 'running', 'badminton', 'cricket'],
    adult_confirmed: true,
    safety_notice_seen_at: now.toISOString(),
    created_at: daysAgoIso(18),
    updated_at: now.toISOString(),
    identity_source: 'local',
  };

  const demoPrefs: UserPreferences = {
    goal: 'general_fitness',
    experience: 'never',
    daysPerWeek: 3,
    durationMinutes: 20,
    environment: 'home',
    equipment: ['bodyweight', 'dumbbells'],
    interests: ['gym', 'running', 'badminton', 'cricket'],
    updatedAt: now.toISOString(),
  };

  const demoPlan = {
    ...generateRulesPlan(demoPrefs, EXERCISES, {
      id: 'demo-plan-v1',
      version: 1,
      createdAt: daysAgoIso(12),
    }),
    acceptedAt: daysAgoIso(12),
  };

  const demoSessions: CompletedSessionRecord[] = [
    {
      id: 'demo-session-3',
      planId: demoPlan.id,
      planVersion: 1,
      dayIndex: 1,
      dayTitle: 'Full Body B',
      readiness: 'ready',
      effort: 'easy',
      isShort: false,
      startedAt: daysAgoIso(1),
      endedAt: daysAgoIso(1),
      durationSeconds: 1140,
      plannedSetsCompleted: 8,
      extraSetsCompleted: 0,
      loggedSets: [
        {
          setKey: 'demo-session-3:goblet_squat:1',
          exerciseId: 'goblet_squat',
          setNo: 1,
          planned: true,
          completed: true,
          reps: 12,
          weight: 8,
          completedAt: daysAgoIso(1),
        },
        {
          setKey: 'demo-session-3:dumbbell_rdl:1',
          exerciseId: 'dumbbell_rdl',
          setNo: 1,
          planned: true,
          completed: true,
          reps: 10,
          weight: 8,
          completedAt: daysAgoIso(1),
        },
      ],
    },
    {
      id: 'demo-session-2',
      planId: demoPlan.id,
      planVersion: 1,
      dayIndex: 0,
      dayTitle: 'Full Body A',
      readiness: 'normal',
      effort: 'ok',
      isShort: false,
      startedAt: daysAgoIso(5),
      endedAt: daysAgoIso(5),
      durationSeconds: 1200,
      plannedSetsCompleted: 8,
      extraSetsCompleted: 0,
      loggedSets: [
        {
          setKey: 'demo-session-2:goblet_squat:1',
          exerciseId: 'goblet_squat',
          setNo: 1,
          planned: true,
          completed: true,
          reps: 10,
          weight: 6,
          completedAt: daysAgoIso(5),
        },
      ],
    },
    {
      id: 'demo-session-1',
      planId: demoPlan.id,
      planVersion: 1,
      dayIndex: 0,
      dayTitle: 'Full Body A (10-min)',
      readiness: 'tired',
      effort: 'ok',
      isShort: true,
      startedAt: daysAgoIso(9),
      endedAt: daysAgoIso(9),
      durationSeconds: 600,
      plannedSetsCompleted: 6,
      extraSetsCompleted: 0,
      loggedSets: [
        {
          setKey: 'demo-session-1:goblet_squat:1',
          exerciseId: 'goblet_squat',
          setNo: 1,
          planned: true,
          completed: true,
          reps: 8,
          weight: 4,
          completedAt: daysAgoIso(9),
        },
      ],
    },
  ];

  const demoOverview: ToliOverview = {
    squadId: 'local-toli-demo',
    name: 'Guided Demo Toli (Sample)',
    totalSteps: 22 + 12 + 9,
    pastMemberSteps: 0,
    inviteCode: 'DEMO2026',
    source: 'local',
    updatedAt: now.toISOString(),
    members: [
      {
        id: demoProfile.id,
        nickname: demoProfile.nickname,
        avatarColour: demoProfile.avatar_colour,
        joinedAt: daysAgoIso(12),
        lastSessionDate: daysAgoIso(1).slice(0, 10),
        trailSteps: 22,
        weeklyPlanPercent: 67,
        latestSessionId: 'demo-session-3',
      },
      {
        id: 'demo-mate-sam',
        nickname: 'Sam (Sample)',
        avatarColour: '#60A5FA',
        joinedAt: daysAgoIso(11),
        lastSessionDate: daysAgoIso(2).slice(0, 10),
        trailSteps: 12,
        weeklyPlanPercent: 100,
        latestSessionId: 'demo-sam-s1',
      },
      {
        id: 'demo-mate-priya',
        nickname: 'Priya (Sample)',
        avatarColour: '#34D399',
        joinedAt: daysAgoIso(10),
        lastSessionDate: daysAgoIso(1).slice(0, 10),
        trailSteps: 9,
        weeklyPlanPercent: 50,
        latestSessionId: 'demo-priya-s1',
      },
    ],
  };

  const demoActivities: ActivityLogEntry[] = [
    {
      id: 'demo-act-run-1',
      sport: 'running',
      title: 'Sunday Sunrise 5K Run',
      durationMinutes: 34,
      effort: 'ok',
      note: 'Coffee with the crew after finishing!',
      loggedAt: daysAgoIso(2),
    },
    {
      id: 'demo-act-badminton-1',
      sport: 'badminton',
      title: 'Badminton session',
      durationMinutes: 60,
      effort: 'hard',
      note: 'Won 2 doubles matches in a row.',
      loggedAt: daysAgoIso(4),
    },
    {
      id: 'demo-act-cricket-1',
      sport: 'cricket',
      title: 'Cricket session',
      durationMinutes: 75,
      effort: 'ok',
      note: 'Friday twilight box cricket.',
      loggedAt: daysAgoIso(6),
    },
    {
      id: 'demo-act-walk-1',
      sport: 'walking',
      title: 'Walking session',
      durationMinutes: 25,
      effort: 'easy',
      note: 'Evening recovery walk.',
      loggedAt: daysAgoIso(8),
    },
  ];

  const demoEventRegs: EventRegistration[] = [
    {
      eventId: 'evt-sunday-coffee-run',
      role: 'organiser',
      joinedAt: daysAgoIso(10),
      checkedInAt: daysAgoIso(2),
      certificateIssuedAt: daysAgoIso(2),
    },
    {
      eventId: 'evt-sunday-badminton',
      role: 'participant',
      joinedAt: daysAgoIso(8),
      checkedInAt: daysAgoIso(4),
      certificateIssuedAt: daysAgoIso(4),
    },
    {
      eventId: 'evt-daily-morning-run',
      role: 'participant',
      joinedAt: daysAgoIso(1),
      checkedInAt: null,
      certificateIssuedAt: null,
    },
  ];

  const demoSuggestions: ProgressionSuggestion[] = [
    {
      id: 'demo-suggestion-squat',
      exerciseId: 'goblet_squat',
      exerciseName: 'Dumbbell Goblet Squat',
      kind: 'add_reps',
      message:
        'You hit 12 reps comfortably with Easy effort. Try 10–14 reps next time?',
      proposedRepMin: 10,
      proposedRepMax: 14,
      createdAt: daysAgoIso(1),
    },
  ];

  const demoReminder: ReminderPreference = {
    enabled: true,
    timeHHMM: '07:00',
    label: 'Morning movement check-in',
  };

  // Clear previous state before loading clean sample data
  resetLocalData();
  clearAllSessionStorage();
  clearToliStorage();
  clearActivityStorage();

  setStoredProfile(demoProfile);
  setStoredPreferences(demoPrefs);
  setStoredActivePlan(demoPlan);
  setStoredDraftPlan(null);
  saveActiveSession(null);
  savePendingSuggestions(demoSuggestions);
  setActiveSquadMeta(demoOverview.squadId, demoOverview.inviteCode);
  saveCachedToliOverview(demoOverview);
  // Set slightly lower animated baseline so the Trail marker visibly glides forward!
  setLastAnimatedSteps(34);

  try {
    window.localStorage.setItem(
      'fittoli:v1:completed_sessions',
      JSON.stringify(demoSessions),
    );
    window.localStorage.setItem(
      'fittoli:v1:activities',
      JSON.stringify(demoActivities),
    );
    window.localStorage.setItem(
      'fittoli:v1:event_registrations',
      JSON.stringify(demoEventRegs),
    );
    window.localStorage.setItem(
      'fittoli:v1:reminder_pref',
      JSON.stringify(demoReminder),
    );
    window.localStorage.setItem(DEMO_FLAG_KEY, 'true');
  } catch {
    // Ignore storage quota errors safely.
  }

  return demoProfile;
}

/**
 * Exits guided demo mode and clears ALL sample/demo data so the user starts fresh.
 */
export function exitDemoModeAndClear(): void {
  resetLocalData();
  clearAllSessionStorage();
  clearToliStorage();
  clearActivityStorage();
  try {
    window.localStorage.removeItem(DEMO_FLAG_KEY);
  } catch {
    // Ignore storage errors safely.
  }
}
