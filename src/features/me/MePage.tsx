import { useState } from 'react';
import { Award, Eye, EyeOff, Flame, Trophy } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { EXERCISE_MAP } from '../../lib/exercises';
import { resetAllUserData } from '../../lib/identity';
import {
  computeBadges,
  computeFavouriteExercises,
  computePersonalBests,
  computePlannedDayStreak,
  computeRecap,
  computeStrengthTrend,
  computeWeeklyConsistencyBars,
  computeWeeksCompleted,
} from '../../lib/progressStats';
import { getCompletedSessions } from '../../lib/sessionStorage';
import { getStoredActivePlan } from '../../lib/storage';
import { getPendingSyncCount } from '../../lib/syncQueue';
import type { UserProfile } from '../../lib/types';
import {
  BottomSheet,
  Card,
  EmptyState,
  PillButton,
  PrimaryButton,
  SampleBadge,
  SecondaryButton,
} from '../../ui';
import { ConsistencyChart, StrengthChart } from './MeCharts';

const SHOW_STREAK_KEY = 'fittoli:v1:show_streak';

interface MePageProps {
  profile: UserProfile;
  onReset: () => void;
}

/**
 * FR-002, FR-005, FR-080 to FR-084, FR-090 to FR-095:
 * Personal fitness portfolio where EVERY number traces directly to real logs.
 */
export function MePage({ profile, onReset }: MePageProps) {
  const navigate = useNavigate();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [recapPeriod, setRecapPeriod] = useState<'week' | 'month'>('week');
  const [showStreak, setShowStreak] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem(SHOW_STREAK_KEY);
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });

  const sessions = getCompletedSessions();
  const activePlan = getStoredActivePlan();
  const weeklyTarget = activePlan?.days.length ?? 3;
  const pendingSync = getPendingSyncCount();
  const now = new Date();

  const weeksCompleted = computeWeeksCompleted(sessions, weeklyTarget);
  const personalBests = computePersonalBests(sessions, EXERCISE_MAP);
  const favourites = computeFavouriteExercises(sessions, EXERCISE_MAP, 4);
  const totalPlannedSets = sessions.reduce(
    (sum, s) => sum + s.plannedSetsCompleted,
    0,
  );
  const badges = computeBadges({
    sessions,
    weeksCompleted,
    personalBestsCount: personalBests.length,
    totalPlannedSets,
  });
  const streak = computePlannedDayStreak(sessions, weeklyTarget, now);
  const weeklyBars = computeWeeklyConsistencyBars(sessions, weeklyTarget, now, 6);
  const recap = computeRecap(sessions, recapPeriod, now, EXERCISE_MAP);
  const topExercise = favourites[0];
  const strengthPoints = topExercise
    ? computeStrengthTrend(sessions, topExercise.exerciseId)
    : [];

  const handleToggleStreak = () => {
    const next = !showStreak;
    setShowStreak(next);
    try {
      window.localStorage.setItem(SHOW_STREAK_KEY, String(next));
    } catch {
      // Ignore storage quota errors safely.
    }
  };

  const handleConfirmReset = async () => {
    setResetting(true);
    try {
      await resetAllUserData();
      setConfirmOpen(false);
      onReset();
      navigate('/welcome', { replace: true });
    } finally {
      setResetting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Identity Header */}
      <header className="flex items-center gap-4">
        <div
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-xl font-extrabold text-[#101800] ring-2 ring-white/15"
          style={{ backgroundColor: profile.avatar_colour }}
          aria-hidden="true"
        >
          {profile.nickname.charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0 flex-1 space-y-1">
          <h1 className="truncate text-2xl font-extrabold tracking-tight text-text-main">
            {profile.nickname}
          </h1>
          <div className="flex flex-wrap items-center gap-2">
            <SampleBadge
              label={
                profile.identity_source === 'supabase'
                  ? 'Anonymous cloud'
                  : 'Local device only'
              }
            />
            {pendingSync > 0 && (
              <span className="text-[11px] font-medium text-text-secondary">
                {pendingSync} queued to sync
              </span>
            )}
          </div>
        </div>
      </header>

      {/* Core Portfolio Stats (all from real logs) */}
      <div className="grid grid-cols-3 gap-2.5">
        <Card className="p-3 text-center">
          <p className="text-2xl font-extrabold tabular-nums text-accent">
            {sessions.length}
          </p>
          <p className="text-[11px] font-semibold text-text-secondary">
            Sessions
          </p>
        </Card>
        <Card className="p-3 text-center">
          <p className="text-2xl font-extrabold tabular-nums text-text-main">
            {weeksCompleted}
          </p>
          <p className="text-[11px] font-semibold text-text-secondary">
            Weeks done
          </p>
        </Card>
        <Card className="p-3 text-center">
          <p className="text-2xl font-extrabold tabular-nums text-text-main">
            {personalBests.length}
          </p>
          <p className="text-[11px] font-semibold text-text-secondary">
            PRs set
          </p>
        </Card>
      </div>

      {/* Optional Planned-Day Streak (FR-095: user can hide it) */}
      <Card className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Flame className="h-4 w-4 text-accent" aria-hidden="true" />
            <h2 className="text-sm font-bold text-text-main">
              Planned-day streak
            </h2>
          </div>
          <button
            type="button"
            onClick={handleToggleStreak}
            aria-label={showStreak ? 'Hide streak' : 'Show streak'}
            className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-white/[0.12] bg-white/[0.04] px-3 text-[11px] font-bold text-text-secondary hover:text-text-main"
          >
            {showStreak ? (
              <>
                <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                Hide
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                Show
              </>
            )}
          </button>
        </div>

        {showStreak && (
          <div className="space-y-2">
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3 text-center">
                <p className="text-2xl font-extrabold tabular-nums text-accent">
                  {streak.currentRun}
                </p>
                <p className="text-[11px] text-text-secondary">Current run</p>
              </div>
              <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3 text-center">
                <p className="text-2xl font-extrabold tabular-nums text-text-main">
                  {streak.longestRun}
                </p>
                <p className="text-[11px] text-text-secondary">Longest run</p>
              </div>
            </div>
            <p className="text-[11px] text-text-secondary">{streak.note}</p>
          </div>
        )}
      </Card>

      {/* Weekly / Monthly Recap (FR-084) */}
      <Card className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-text-main">Recap</h2>
          <div className="flex gap-1 rounded-full border border-white/[0.1] bg-white/[0.03] p-0.5">
            {(['week', 'month'] as const).map((period) => (
              <button
                key={period}
                type="button"
                onClick={() => setRecapPeriod(period)}
                className={[
                  'min-h-[34px] rounded-full px-3 text-[11px] font-bold capitalize transition-colors',
                  recapPeriod === period
                    ? 'bg-accent text-accent-ink'
                    : 'text-text-secondary hover:text-text-main',
                ].join(' ')}
              >
                {period}
              </button>
            ))}
          </div>
        </div>
        <p className="text-xs text-text-secondary">{recap.label}</p>
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-2.5">
            <p className="text-lg font-extrabold tabular-nums text-text-main">
              {recap.sessions}
            </p>
            <p className="text-[10px] text-text-secondary">Sessions</p>
          </div>
          <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-2.5">
            <p className="text-lg font-extrabold tabular-nums text-accent">
              {recap.plannedSets}
            </p>
            <p className="text-[10px] text-text-secondary">Planned sets</p>
          </div>
          <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-2.5">
            <p className="text-lg font-extrabold tabular-nums text-text-main">
              {recap.totalMinutes}m
            </p>
            <p className="text-[10px] text-text-secondary">Time moved</p>
          </div>
        </div>
      </Card>

      {/* Consistency Chart */}
      <Card className="space-y-2">
        <h2 className="text-sm font-bold text-text-main">
          Weekly consistency
        </h2>
        <ConsistencyChart bars={weeklyBars} />
      </Card>

      {/* Simple Strength Trend Chart */}
      {topExercise && strengthPoints.length > 0 && (
        <Card className="space-y-2">
          <h2 className="text-sm font-bold text-text-main">
            Progression trend
          </h2>
          <StrengthChart
            exerciseName={topExercise.exerciseName}
            points={strengthPoints}
          />
        </Card>
      )}

      {/* Personal Bests (FR-081) */}
      <section className="space-y-2.5">
        <h2 className="flex items-center gap-1.5 text-sm font-bold text-text-main">
          <Trophy className="h-4 w-4 text-accent" aria-hidden="true" />
          Personal bests
        </h2>
        {personalBests.length === 0 ? (
          <EmptyState
            title="No personal bests yet"
            description="Complete your first workout to start recording exercise milestones from real logs."
            action={
              <PillButton className="w-full" onClick={() => navigate('/today')}>
                Go to Today
              </PillButton>
            }
          />
        ) : (
          <Card className="divide-y divide-white/[0.08] p-0">
            {personalBests.slice(0, 6).map((pr) => (
              <div key={pr.exerciseId} className="space-y-0.5 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-bold text-text-main">
                    {pr.exerciseName}
                  </p>
                  <span className="shrink-0 text-xs font-extrabold tabular-nums text-accent">
                    {pr.weight ? `${pr.weight} kg × ${pr.reps}` : `${pr.reps} reps`}
                  </span>
                </div>
                <p className="text-[11px] text-text-secondary">{pr.reason}</p>
              </div>
            ))}
          </Card>
        )}
      </section>

      {/* Favourite Exercises */}
      {favourites.length > 0 && (
        <Card className="space-y-2.5">
          <h2 className="text-sm font-bold text-text-main">
            Favourite exercises
          </h2>
          <ul className="divide-y divide-white/[0.08]">
            {favourites.map((fav) => (
              <li
                key={fav.exerciseId}
                className="flex items-center justify-between gap-2 py-2 text-xs first:pt-0 last:pb-0"
              >
                <span className="font-semibold text-text-main">
                  {fav.exerciseName}
                </span>
                <span className="font-bold tabular-nums text-text-secondary">
                  {fav.count} {fav.count === 1 ? 'set' : 'sets'}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* Badges with transparent earning rules (FR-083, FR-111) */}
      <Card className="space-y-3">
        <h2 className="flex items-center gap-1.5 text-sm font-bold text-text-main">
          <Award className="h-4 w-4 text-accent" aria-hidden="true" />
          Badges &amp; earning rules
        </h2>
        <ul className="space-y-2.5">
          {badges.map((badge) => (
            <li
              key={badge.id}
              className={[
                'rounded-xl border p-3',
                badge.earned
                  ? 'border-accent/35 bg-accent/10'
                  : 'border-white/[0.08] bg-white/[0.02]',
              ].join(' ')}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-extrabold text-text-main">
                  {badge.title}
                </p>
                <span
                  className={[
                    'text-[10px] font-bold uppercase tracking-wider',
                    badge.earned ? 'text-accent' : 'text-text-secondary',
                  ].join(' ')}
                >
                  {badge.earned ? 'Earned' : badge.progressLabel}
                </span>
              </div>
              <p className="mt-1 text-[11px] leading-snug text-text-secondary">
                {badge.rule}
              </p>
            </li>
          ))}
        </ul>
      </Card>

      {/* Journey Timeline */}
      {sessions.length > 0 && (
        <Card className="space-y-2.5">
          <h2 className="text-sm font-bold text-text-main">Journey timeline</h2>
          <ul className="divide-y divide-white/[0.08]">
            {sessions.slice(0, 8).map((session) => (
              <li
                key={session.id}
                className="flex items-center justify-between gap-2 py-2.5 text-xs first:pt-0 last:pb-0"
              >
                <div>
                  <p className="font-bold text-text-main">{session.dayTitle}</p>
                  <p className="text-[11px] text-text-secondary">
                    {new Date(session.endedAt).toLocaleDateString()} ·{' '}
                    {Math.max(1, Math.round(session.durationSeconds / 60))} min
                    {session.effort ? ` · ${session.effort}` : ''}
                  </p>
                </div>
                <span className="shrink-0 font-extrabold tabular-nums text-accent">
                  +{session.plannedSetsCompleted} steps
                </span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* Privacy & Reset (FR-005) */}
      <Card className="space-y-3">
        <h2 className="text-sm font-bold text-text-main">Data &amp; privacy</h2>
        <p className="text-xs leading-relaxed text-text-secondary">
          Every number on this screen comes directly from your real logged
          sessions — no fake stats or body measurements.
        </p>
        <SecondaryButton fullWidth onClick={() => setConfirmOpen(true)}>
          Reset my data
        </SecondaryButton>
      </Card>

      <BottomSheet
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Reset my data?"
      >
        <p>
          This removes your nickname, preferences, sessions, and local records
          from this browser and returns you to the welcome screen. Past Trail
          steps in any squad stay as &ldquo;Past member&rdquo; so the group
          never loses progress.
        </p>
        <div className="space-y-2.5">
          <PrimaryButton onClick={handleConfirmReset} disabled={resetting}>
            {resetting ? 'Resetting...' : 'Yes, reset my data'}
          </PrimaryButton>
          <SecondaryButton
            fullWidth
            onClick={() => setConfirmOpen(false)}
            disabled={resetting}
          >
            Cancel
          </SecondaryButton>
        </div>
      </BottomSheet>
    </div>
  );
}
