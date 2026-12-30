import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Copy,
  Flame,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  getActivityLogs,
  getEventRegistrations,
} from '../../lib/activityStorage';
import { EXERCISE_MAP } from '../../lib/exercises';
import { getSportEmoji, getSportLabel } from '../../lib/identity';
import { getCompletedSessions } from '../../lib/sessionStorage';
import type { UserProfile } from '../../lib/types';
import {
  buildSampleWrappedSummary,
  computeWrappedSummary,
  type WrappedPeriod,
} from '../../lib/wrappedStats';
import {
  AvatarBadge,
  Card,
  PrimaryButton,
  SampleBadge,
  SecondaryButton,
} from '../../ui';

interface WrappedPageProps {
  profile: UserProfile;
}

const TOTAL_SLIDES = 6;

/**
 * Spotify Wrapped-style Monthly & Yearly story deck.
 * Computes strictly from real local gym sessions, multi-sport activities,
 * and community event registrations — with a clearly labelled Sample preview
 * option when the user wants to explore the full deck first.
 */
export function WrappedPage({ profile }: WrappedPageProps) {
  const navigate = useNavigate();
  const [period, setPeriod] = useState<WrappedPeriod>('month');
  const [slide, setSlide] = useState(0);
  const [forceSample, setForceSample] = useState(false);
  const [copied, setCopied] = useState(false);

  const sessions = getCompletedSessions();
  const activities = getActivityLogs();
  const eventRegs = getEventRegistrations();

  const realSummary = useMemo(
    () =>
      computeWrappedSummary({
        period,
        sessions,
        activities,
        eventRegs,
        exerciseNameById: EXERCISE_MAP,
      }),
    [period, sessions, activities, eventRegs],
  );

  const useSample =
    forceSample ||
    (realSummary.totalSessions === 0 && realSummary.eventsJoined === 0);

  const summary = useMemo(
    () => (useSample ? buildSampleWrappedSummary(period) : realSummary),
    [useSample, period, realSummary],
  );

  const handleSwitchPeriod = (next: WrappedPeriod) => {
    setPeriod(next);
    setSlide(0);
  };

  const handleShareText = async () => {
    const label = summary.isSamplePreview ? '[Sample Preview] ' : '';
    const text = `${label}My FitToli ${summary.periodLabel} Wrapped!\n• Sessions: ${summary.totalSessions}\n• Time moved: ${summary.totalMinutes} min\n• Community events: ${summary.eventsJoined} (${summary.certificatesEarned} certificates)\n• Archetype: ${summary.archetypeTitle}\n\nEvery rep moves you forward.`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Ignore clipboard errors gracefully.
    }
  };

  return (
    <div className="space-y-4">
      <header className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => navigate('/me')}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-white/[0.1] bg-white/[0.04] px-3.5 text-xs font-semibold text-text-main hover:bg-white/[0.08]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Me
        </button>
        <div className="flex gap-1 rounded-full border border-white/[0.12] bg-white/[0.03] p-0.5">
          {(['month', 'year'] as const).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => handleSwitchPeriod(item)}
              className={[
                'min-h-[36px] rounded-full px-3 text-xs font-bold capitalize transition-colors',
                period === item
                  ? 'bg-accent text-accent-ink'
                  : 'text-text-secondary hover:text-text-main',
              ].join(' ')}
            >
              {item}ly
            </button>
          ))}
        </div>
      </header>

      {/* Progress segments (story deck indicator) */}
      <div className="grid grid-cols-6 gap-1.5" aria-label={`Slide ${slide + 1} of ${TOTAL_SLIDES}`}>
        {Array.from({ length: TOTAL_SLIDES }).map((_, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setSlide(idx)}
            aria-label={`Go to slide ${idx + 1}`}
            className={[
              'h-1.5 rounded-full transition-all',
              idx <= slide ? 'bg-accent' : 'bg-white/[0.16]',
            ].join(' ')}
          />
        ))}
      </div>

      {/* Main Story Card */}
      <Card className="relative flex min-h-[380px] flex-col justify-between overflow-hidden border-accent/30 bg-gradient-to-br from-[#162717] via-[#0D160E] to-[#050706] p-6 shadow-[0_0_50px_rgba(183,255,0,0.08)]">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-accent">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            FitToli Wrapped
          </span>
          {summary.isSamplePreview && <SampleBadge label="Sample preview" />}
        </div>

        {/* SLIDE 0: Intro */}
        {slide === 0 && (
          <div className="my-auto space-y-4 text-center">
            <div className="mx-auto flex justify-center">
              <AvatarBadge
                nickname={profile.nickname}
                colour={profile.avatar_colour}
                logo={profile.avatar_logo}
                size="xl"
              />
            </div>
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-widest text-text-secondary">
                {summary.periodLabel}
              </p>
              <h1 className="text-[30px] font-extrabold leading-tight tracking-tight text-text-main">
                Your movement story, {profile.nickname}.
              </h1>
              <p className="text-sm text-text-secondary">
                Gym sets, sports played, runs joined, and the momentum you built.
              </p>
            </div>
          </div>
        )}

        {/* SLIDE 1: Total Sessions & Minutes */}
        {slide === 1 && (
          <div className="my-auto space-y-5 text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-text-secondary">
              You showed up
            </p>
            <div>
              <p className="text-[64px] font-extrabold leading-none tabular-nums text-accent">
                {summary.totalSessions}
              </p>
              <p className="mt-2 text-lg font-bold text-text-main">
                total sessions logged
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="rounded-2xl border border-white/[0.1] bg-white/[0.04] p-3">
                <p className="text-2xl font-extrabold tabular-nums text-text-main">
                  {summary.totalMinutes}
                </p>
                <p className="text-[11px] text-text-secondary">minutes moved</p>
              </div>
              <div className="rounded-2xl border border-white/[0.1] bg-white/[0.04] p-3">
                <p className="text-2xl font-extrabold tabular-nums text-accent">
                  {summary.consistencyDays}
                </p>
                <p className="text-[11px] text-text-secondary">active days</p>
              </div>
            </div>
          </div>
        )}

        {/* SLIDE 2: Top Sport */}
        {slide === 2 && (
          <div className="my-auto space-y-4 text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-text-secondary">
              Your signature activity
            </p>
            {summary.topSport ? (
              <>
                <p className="text-6xl" aria-hidden="true">
                  {getSportEmoji(summary.topSport.id)}
                </p>
                <h2 className="text-3xl font-extrabold tracking-tight text-accent">
                  {getSportLabel(summary.topSport.id)}
                </h2>
                <p className="text-sm text-text-secondary">
                  {summary.topSport.count} sessions · {summary.topSport.minutes} minutes
                </p>
                <p className="text-xs text-text-secondary">
                  Gym: {summary.gymSessions} · Other sports: {summary.sportSessions}
                </p>
              </>
            ) : (
              <p className="text-sm text-text-secondary">
                Log a workout or sport to reveal your #1 activity.
              </p>
            )}
          </div>
        )}

        {/* SLIDE 3: Planned Sets & Favourite Move */}
        {slide === 3 && (
          <div className="my-auto space-y-4 text-center">
            <Flame className="mx-auto h-10 w-10 text-accent" aria-hidden="true" />
            <p className="text-xs font-bold uppercase tracking-widest text-text-secondary">
              Trail power earned
            </p>
            <p className="text-[56px] font-extrabold leading-none tabular-nums text-text-main">
              {summary.plannedSets}
            </p>
            <p className="text-sm font-bold text-accent">
              planned sets pushed your Toli forward
            </p>
            {summary.topExerciseName && (
              <p className="rounded-full border border-white/[0.12] bg-white/[0.04] px-4 py-1.5 text-xs text-text-main">
                Most logged move: <strong>{summary.topExerciseName}</strong>
              </p>
            )}
          </div>
        )}

        {/* SLIDE 4: Community Events & Certificates */}
        {slide === 4 && (
          <div className="my-auto space-y-5 text-center">
            <Trophy className="mx-auto h-10 w-10 text-accent" aria-hidden="true" />
            <p className="text-xs font-bold uppercase tracking-widest text-text-secondary">
              Community impact
            </p>
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-2xl border border-white/[0.1] bg-white/[0.04] p-3">
                <p className="text-2xl font-extrabold tabular-nums text-accent">
                  {summary.eventsJoined}
                </p>
                <p className="text-[10px] text-text-secondary">Joined</p>
              </div>
              <div className="rounded-2xl border border-white/[0.1] bg-white/[0.04] p-3">
                <p className="text-2xl font-extrabold tabular-nums text-text-main">
                  {summary.eventsOrganised}
                </p>
                <p className="text-[10px] text-text-secondary">Organised</p>
              </div>
              <div className="rounded-2xl border border-white/[0.1] bg-white/[0.04] p-3">
                <p className="text-2xl font-extrabold tabular-nums text-text-main">
                  {summary.certificatesEarned}
                </p>
                <p className="text-[10px] text-text-secondary">Certificates</p>
              </div>
            </div>
            <p className="text-xs text-text-secondary">
              Every morning run, coffee stop, and friendly match counts toward
              your FitToli identity.
            </p>
          </div>
        )}

        {/* SLIDE 5: Archetype & Share */}
        {slide === 5 && (
          <div className="my-auto space-y-4 text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-accent">
              Your {period === 'year' ? 'yearly' : 'monthly'} archetype
            </p>
            <h2 className="text-3xl font-extrabold tracking-tight text-text-main">
              {summary.archetypeTitle}
            </h2>
            <p className="text-sm leading-relaxed text-text-secondary">
              {summary.archetypeTagline}
            </p>
            <div className="pt-2">
              <PrimaryButton onClick={handleShareText}>
                <Copy className="h-4 w-4" aria-hidden="true" />
                {copied ? 'Copied caption!' : 'Copy Wrapped summary'}
              </PrimaryButton>
            </div>
          </div>
        )}

        {/* Card Footer */}
        <p className="text-center text-[11px] font-semibold text-text-secondary">
          {slide + 1} / {TOTAL_SLIDES} · Every rep moves you forward.
        </p>
      </Card>

      {/* Navigation controls */}
      <div className="grid grid-cols-2 gap-2.5">
        <SecondaryButton
          disabled={slide === 0}
          onClick={() => setSlide((s) => Math.max(0, s - 1))}
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          Previous
        </SecondaryButton>
        {slide < TOTAL_SLIDES - 1 ? (
          <PrimaryButton onClick={() => setSlide((s) => Math.min(TOTAL_SLIDES - 1, s + 1))}>
            Next slide
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </PrimaryButton>
        ) : (
          <PrimaryButton onClick={() => setSlide(0)}>
            Replay story
          </PrimaryButton>
        )}
      </div>

      {/* Transparent sample toggle */}
      {realSummary.totalSessions > 0 || realSummary.eventsJoined > 0 ? (
        <button
          type="button"
          onClick={() => setForceSample((v) => !v)}
          className="w-full py-2 text-center text-xs font-semibold text-text-secondary hover:text-accent"
        >
          {useSample ? 'Switch back to my real stats' : 'Preview with sample data'}
        </button>
      ) : (
        <p className="text-center text-[11px] text-text-secondary">
          Showing a clearly labelled sample preview until you log your first
          workout, sport, or community event.
        </p>
      )}
    </div>
  );
}
