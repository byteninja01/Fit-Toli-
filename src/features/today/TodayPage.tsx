import { useState } from 'react';
import { CalendarHeart, Camera, Clock, Play, Sparkles, TrendingUp, Trophy } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { adaptItemsForSessionMode } from '../../lib/progression';
import {
  getDaysSinceLastSession,
  getRescheduledNextOpenDay,
  shouldShowWelcomeBack,
} from '../../lib/progressStats';
import {
  countSessionsThisWeek,
  getActiveSession,
  getCompletedSessions,
  getPendingSuggestions,
  isTodaySkipped,
  markTodaySkipped,
  saveActiveSession,
  savePendingSuggestions,
} from '../../lib/sessionStorage';
import {
  getStoredActivePlan,
  getStoredDraftPlan,
  getStoredPreferences,
  setStoredActivePlan,
} from '../../lib/storage';
import {
  dismissTryThisToday,
  isTryThisDismissedToday,
  pickTryThisToday,
} from '../../lib/tryThis';
import { enqueueSyncMutation } from '../../lib/syncQueue';
import type {
  ActiveSessionState,
  ProgressionSuggestion,
  ReadinessOption,
  SessionMode,
  UserProfile,
} from '../../lib/types';
import {
  AvatarBadge,
  Card,
  EmptyState,
  FunFactCard,
  PillButton,
  PrimaryButton,
  ProgressBar,
  SecondaryButton,
} from '../../ui';
import { LogActivitySheet } from './LogActivitySheet';
import { TryThisCard } from './TryThisCard';
import { WelcomeBackBanner } from './WelcomeBackBanner';

interface TodayPageProps {
  profile: UserProfile;
}

const READINESS_OPTIONS: Array<{ id: ReadinessOption; label: string }> = [
  { id: 'ready', label: 'Ready' },
  { id: 'normal', label: 'Normal' },
  { id: 'tired', label: 'Tired' },
];

/**
 * FR-040, FR-046, FR-050, FR-051, FR-082, FR-094:
 * Next session, weekly target, readiness check-in (with Tired options),
 * one Start CTA, and "Not today" secondary action.
 */
export function TodayPage({ profile }: TodayPageProps) {
  const navigate = useNavigate();
  const [activePlan, setActivePlan] = useState(() => getStoredActivePlan());
  const draftPlan = getStoredDraftPlan();
  const activeSession = getActiveSession();
  const completedSessions = getCompletedSessions();

  const [readiness, setReadiness] = useState<ReadinessOption>('normal');
  const [sessionMode, setSessionMode] = useState<SessionMode>('normal');
  const [skippedToday, setSkippedToday] = useState(() => isTodaySkipped());
  const [suggestions, setSuggestions] = useState<ProgressionSuggestion[]>(() =>
    getPendingSuggestions(),
  );
  const [tryThisDismissed, setTryThisDismissed] = useState(() =>
    isTryThisDismissedToday(),
  );
  const [activityOpen, setActivityOpen] = useState(false);
  const [activityNotice, setActivityNotice] = useState<string | null>(null);
  const tryThis = pickTryThisToday(getStoredPreferences(), activePlan);

  if (!activePlan) {
    return (
      <div className="space-y-5">
        <header className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-accent">
              Today
            </p>
            <h1 className="text-[28px] font-extrabold tracking-tight text-text-main">
              Hi, {profile.nickname}
            </h1>
          </div>
          <AvatarBadge
            nickname={profile.nickname}
            colour={profile.avatar_colour}
            logo={profile.avatar_logo}
            size="md"
          />
        </header>
        <EmptyState
          title={draftPlan ? 'Review your draft plan' : 'Set up your first week'}
          description={
            draftPlan
              ? 'Your Standard plan is ready to preview. Accept it to unlock your first session.'
              : 'Answer 4 quick questions to build a beginner weekly plan — no AI needed.'
          }
          action={
            <PillButton
              className="w-full"
              onClick={() => navigate(draftPlan ? '/plan' : '/onboarding')}
            >
              {draftPlan ? 'Preview & accept plan' : 'Start 4-step setup'}
            </PillButton>
          }
        />
      </div>
    );
  }

  const weeklyTarget = activePlan.days.length;
  const doneThisWeek = countSessionsThisWeek(completedSessions);
  const nextDayIndex =
    completedSessions.length > 0
      ? (completedSessions[0]!.dayIndex + 1) % activePlan.days.length
      : 0;
  const nextDay = activePlan.days[nextDayIndex] ?? activePlan.days[0]!;

  const handleSelectReadiness = (next: ReadinessOption) => {
    setReadiness(next);
    if (next !== 'tired' && sessionMode === 'reduced_sets') {
      setSessionMode('normal');
    }
  };

  const handleStart = (overrideMode?: SessionMode) => {
    if (activeSession && activeSession.status === 'in_progress') {
      navigate('/session');
      return;
    }

    const mode = overrideMode ?? sessionMode;
    const adaptedItems = adaptItemsForSessionMode(nextDay.items, mode);
    const sessionId =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `session-${Date.now()}`;
    const startedAt = new Date().toISOString();

    const session: ActiveSessionState = {
      id: sessionId,
      planId: activePlan.id,
      planVersion: activePlan.version,
      dayIndex: nextDayIndex,
      dayTitle: mode === 'short_10m' ? `${nextDay.title} (10-min)` : nextDay.title,
      readiness,
      mode,
      isShort: mode === 'short_10m',
      startedAt,
      currentExerciseIndex: 0,
      items: adaptedItems,
      loggedSets: [],
      status: 'in_progress',
      endedAt: null,
      durationSeconds: null,
      effort: null,
    };

    saveActiveSession(session);
    enqueueSyncMutation({
      clientMutationId: `session:${session.id}`,
      entity: 'session',
      action: 'upsert',
      payload: {
        id: session.id,
        plan_id: null,
        started_at: session.startedAt,
        readiness: session.readiness,
        is_short: session.isShort,
        status: 'in_progress',
      },
    });
    navigate('/session');
  };

  const handleNotToday = () => {
    markTodaySkipped();
    setSkippedToday(true);
  };

  const handleAcceptSuggestion = (suggestion: ProgressionSuggestion) => {
    if (
      suggestion.kind === 'add_reps' &&
      suggestion.proposedRepMin &&
      suggestion.proposedRepMax
    ) {
      const updatedPlan = {
        ...activePlan,
        version: activePlan.version + 1,
        days: activePlan.days.map((day) => ({
          ...day,
          items: day.items.map((item) =>
            item.exerciseId === suggestion.exerciseId
              ? {
                  ...item,
                  repMin: suggestion.proposedRepMin!,
                  repMax: suggestion.proposedRepMax!,
                }
              : item,
          ),
        })),
      };
      setActivePlan(updatedPlan);
      setStoredActivePlan(updatedPlan);
    }

    const remaining = suggestions.filter((s) => s.id !== suggestion.id);
    setSuggestions(remaining);
    savePendingSuggestions(remaining);
  };

  const handleDismissSuggestion = (id: string) => {
    const remaining = suggestions.filter((s) => s.id !== id);
    setSuggestions(remaining);
    savePendingSuggestions(remaining);
  };

  const estimatedLabel =
    sessionMode === 'short_10m' ? 10 : nextDay.estimatedMinutes;
  const showWelcomeBack = shouldShowWelcomeBack(completedSessions);
  const daysAway = getDaysSinceLastSession(completedSessions) ?? 0;
  const nextOpenDay = getRescheduledNextOpenDay(completedSessions);

  return (
    <div className="space-y-5">
      {/* Header with consistent nickname & avatar (FR-002) */}
      <header className="flex items-center justify-between gap-3">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-accent">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Today
          </p>
          <h1 className="text-[28px] font-extrabold tracking-tight text-text-main">
            Hi, {profile.nickname}
          </h1>
        </div>
        <AvatarBadge
          nickname={profile.nickname}
          colour={profile.avatar_colour}
          logo={profile.avatar_logo}
          size="md"
        />
      </header>

      {activityNotice && (
        <div
          role="status"
          className="rounded-xl border border-accent/35 bg-accent/10 px-3.5 py-2.5 text-center text-xs font-bold text-accent"
        >
          {activityNotice}
        </div>
      )}

      {/* Welcome-back comeback banner after 4+ inactive days (FR-092, FR-093) */}
      {showWelcomeBack && !(activeSession?.status === 'in_progress') && (
        <WelcomeBackBanner
          daysAway={daysAway}
          nextOpenDayLabel={nextOpenDay.label}
          onStartShort={() => handleStart('short_10m')}
          onMoveToNextDay={handleNotToday}
        />
      )}

      {/* Weekly target (FR-082 — no punitive daily streak) */}
      <Card className="space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-text-secondary">
            Weekly target
          </span>
          <span className="text-lg font-extrabold tabular-nums text-accent">
            {doneThisWeek} of {weeklyTarget} this week
          </span>
        </div>
        <ProgressBar
          value={doneThisWeek}
          max={weeklyTarget}
          label="Planned sessions completed"
          showValue={false}
        />
      </Card>

      {/* Pending progression suggestions (SRS 9.2) */}
      {suggestions.length > 0 && (
        <Card className="space-y-3 border-accent/35 bg-accent/10">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-accent">
            <TrendingUp className="h-4 w-4" aria-hidden="true" />
            Suggestion for next time
          </div>
          {suggestions.slice(0, 1).map((suggestion) => (
            <div key={suggestion.id} className="space-y-2.5">
              <p className="text-sm font-bold text-text-main">
                {suggestion.exerciseName}
              </p>
              <p className="text-xs leading-relaxed text-text-secondary">
                {suggestion.message}
              </p>
              <div className="flex gap-2">
                <PillButton onClick={() => handleAcceptSuggestion(suggestion)}>
                  {suggestion.kind === 'add_reps' ? 'Accept update' : 'Got it'}
                </PillButton>
                <SecondaryButton onClick={() => handleDismissSuggestion(suggestion.id)}>
                  Dismiss
                </SecondaryButton>
              </div>
            </div>
          ))}
        </Card>
      )}

      {/* Next session + readiness check-in */}
      <Card className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-text-secondary">
              {activeSession?.status === 'in_progress'
                ? 'Session in progress'
                : `Next session · Day ${nextDay.dayNumber}`}
            </p>
            <h2 className="text-xl font-extrabold text-text-main">
              {activeSession?.status === 'in_progress'
                ? activeSession.dayTitle
                : nextDay.title}
            </h2>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/[0.1] bg-white/[0.04] px-2.5 py-1 text-xs font-bold tabular-nums text-text-secondary">
            <Clock className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            ~{estimatedLabel} min
          </span>
        </div>

        {/* Readiness check-in (FR-050, FR-051) */}
        {!(activeSession?.status === 'in_progress') && (
          <div className="space-y-2.5">
            <p className="text-xs font-bold uppercase tracking-wider text-text-secondary">
              How are you feeling today?
            </p>
            <div
              className="grid grid-cols-3 gap-2"
              role="radiogroup"
              aria-label="Readiness check-in"
            >
              {READINESS_OPTIONS.map((opt) => {
                const selected = readiness === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => handleSelectReadiness(opt.id)}
                    className={[
                      'min-h-[44px] rounded-button border text-xs font-bold transition-colors',
                      selected
                        ? 'border-accent bg-accent text-accent-ink'
                        : 'border-white/[0.1] bg-white/[0.04] text-text-main hover:bg-white/[0.08]',
                    ].join(' ')}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {readiness === 'tired' && (
              <div className="space-y-2 rounded-xl border border-white/[0.1] bg-white/[0.03] p-3">
                <p className="text-xs leading-relaxed text-text-secondary">
                  Totally fine to take it lighter today. Choose an easier version
                  or continue as planned:
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setSessionMode((prev) =>
                        prev === 'reduced_sets' ? 'normal' : 'reduced_sets',
                      )
                    }
                    className={[
                      'min-h-[44px] rounded-button border px-2 text-xs font-bold transition-colors',
                      sessionMode === 'reduced_sets'
                        ? 'border-accent bg-accent/15 text-accent'
                        : 'border-white/[0.12] bg-white/[0.03] text-text-main',
                    ].join(' ')}
                  >
                    Fewer sets
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setSessionMode((prev) =>
                        prev === 'short_10m' ? 'normal' : 'short_10m',
                      )
                    }
                    className={[
                      'min-h-[44px] rounded-button border px-2 text-xs font-bold transition-colors',
                      sessionMode === 'short_10m'
                        ? 'border-accent bg-accent/15 text-accent'
                        : 'border-white/[0.12] bg-white/[0.03] text-text-main',
                    ].join(' ')}
                  >
                    10-min version
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        <PrimaryButton onClick={() => handleStart()}>
          <Play className="h-4 w-4 fill-current" aria-hidden="true" />
          {activeSession?.status === 'in_progress'
            ? 'Resume workout'
            : sessionMode === 'short_10m'
              ? 'Start 10-min session'
              : 'Start'}
        </PrimaryButton>

        {!(activeSession?.status === 'in_progress') && (
          <div className="flex items-center justify-between gap-2">
            <SecondaryButton className="flex-1" onClick={handleNotToday}>
              Not today
            </SecondaryButton>
            {sessionMode !== 'short_10m' && (
              <SecondaryButton
                className="flex-1"
                onClick={() => handleStart('short_10m')}
              >
                10-min version
              </SecondaryButton>
            )}
          </div>
        )}

        {skippedToday && (
          <p className="text-center text-xs leading-relaxed text-text-secondary">
            Rest is part of the plan. Your earned progress stays right here
            whenever you&apos;re ready.
          </p>
        )}
      </Card>

      {/* Optional "Try this today" variation (FR-024, FR-101, FR-102) */}
      {tryThis && !tryThisDismissed && (
        <TryThisCard
          suggestion={tryThis}
          onDismiss={() => {
            dismissTryThisToday();
            setTryThisDismissed(true);
          }}
        />
      )}

      {/* Bite-sized fun fact to keep fitness light & enjoyable */}
      <FunFactCard compact />

      {/* Multi-sport & Community quick actions */}
      <div className="grid grid-cols-2 gap-2">
        <SecondaryButton onClick={() => setActivityOpen(true)} className="text-xs">
          <Trophy className="h-4 w-4 text-accent" aria-hidden="true" />
          Log a sport
        </SecondaryButton>
        <SecondaryButton onClick={() => navigate('/events')} className="text-xs">
          <CalendarHeart className="h-4 w-4 text-accent" aria-hidden="true" />
          Sunday runs
        </SecondaryButton>
      </div>

      {/* Quick FitSnap entry */}
      <SecondaryButton fullWidth onClick={() => navigate('/snap')}>
        <Camera className="h-4 w-4 text-accent" aria-hidden="true" />
        Snap today&apos;s workout or sport
      </SecondaryButton>

      <LogActivitySheet
        open={activityOpen}
        onClose={() => setActivityOpen(false)}
        defaultSport={profile.interests?.[0] ?? 'running'}
        onSaved={(entry) => {
          setActivityNotice(
            `Logged ${entry.title} (${entry.durationMinutes}m) — added to your Me profile & Wrapped!`,
          );
          window.setTimeout(() => setActivityNotice(null), 3200);
        }}
      />
    </div>
  );
}
