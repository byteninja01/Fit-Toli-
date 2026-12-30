import { useState } from 'react';
import { Camera, CheckCircle2, Clock, Footprints } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { EXERCISE_MAP } from '../../lib/exercises';
import { computeProgressionSuggestions } from '../../lib/progression';
import {
  getCompletedSessions,
  getLastSummarySession,
  getPendingSuggestions,
  savePendingSuggestions,
  setLastSummarySession,
  updateCompletedSessionEffort,
} from '../../lib/sessionStorage';
import { getStoredActivePlan } from '../../lib/storage';
import { enqueueSyncMutation, flushSyncQueue } from '../../lib/syncQueue';
import type { EffortOption } from '../../lib/types';
import {
  Card,
  EmptyState,
  FunFactCard,
  PillButton,
  PrimaryButton,
  SecondaryButton,
} from '../../ui';

const EFFORT_OPTIONS: Array<{ id: EffortOption; label: string; hint: string }> = [
  { id: 'easy', label: 'Easy', hint: 'Could do more' },
  { id: 'ok', label: 'OK', hint: 'Just right' },
  { id: 'hard', label: 'Hard', hint: 'Challenging' },
];

/**
 * FR-047, FR-048, FR-052, FR-054, SRS 9.2:
 * Shows completed work, duration, Toli Trail contribution, optional effort
 * rating (Easy / OK / Hard) that generates explainable progression suggestions,
 * and next-step actions.
 */
export function SessionSummaryPage() {
  const navigate = useNavigate();
  const [summary, setSummary] = useState(() => getLastSummarySession());
  const [selectedEffort, setSelectedEffort] = useState<EffortOption | null>(
    () => summary?.effort ?? null,
  );
  const [suggestionCount, setSuggestionCount] = useState(0);

  if (!summary) {
    return (
      <div className="space-y-5">
        <EmptyState
          title="No recent workout summary"
          description="Finish a workout to see your duration, effort rating, and Trail contribution."
          action={
            <PillButton className="w-full" onClick={() => navigate('/today')}>
              Back to Today
            </PillButton>
          }
        />
      </div>
    );
  }

  const mins = Math.max(1, Math.round(summary.durationSeconds / 60));

  const handleSelectEffort = (effort: EffortOption) => {
    setSelectedEffort(effort);
    updateCompletedSessionEffort(summary.id, effort);

    const updated = { ...summary, effort };
    setSummary(updated);
    setLastSummarySession(updated);

    enqueueSyncMutation({
      clientMutationId: `session:${summary.id}:effort`,
      entity: 'session',
      action: 'upsert',
      payload: {
        id: summary.id,
        started_at: summary.startedAt,
        ended_at: summary.endedAt,
        readiness: summary.readiness,
        effort,
        is_short: summary.isShort,
        duration_seconds: summary.durationSeconds,
        status: 'completed',
      },
    });
    void flushSyncQueue();

    // Generate optional SRS 9.2 progression suggestions (user chooses on Today)
    const activePlan = getStoredActivePlan();
    const dayPlan = activePlan?.days[summary.dayIndex];
    if (dayPlan) {
      const previous = getCompletedSessions().filter((s) => s.id !== summary.id);
      const created = computeProgressionSuggestions({
        latestSession: updated,
        previousSessions: previous,
        planItems: dayPlan.items,
        exerciseById: EXERCISE_MAP,
        effort,
      });

      if (created.length > 0) {
        const existing = getPendingSuggestions().filter(
          (item) => !created.some((c) => c.exerciseId === item.exerciseId),
        );
        savePendingSuggestions([...created, ...existing]);
        setSuggestionCount(created.length);
      } else {
        setSuggestionCount(0);
      }
    }
  };

  return (
    <div className="space-y-5 py-2">
      <header className="space-y-2 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-accent/15 text-accent">
          <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
        </div>
        <h1 className="text-[28px] font-extrabold tracking-tight text-text-main">
          Session saved
        </h1>
        <p className="text-sm text-text-secondary">
          Every rep moves you forward. Nice work showing up for {summary.dayTitle}.
        </p>
      </header>

      <div className="grid grid-cols-2 gap-3">
        <Card className="space-y-1 text-center">
          <p className="inline-flex items-center justify-center gap-1 text-xs font-semibold text-text-secondary">
            <Footprints className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            Trail steps
          </p>
          <p className="text-3xl font-extrabold tabular-nums text-accent">
            +{summary.plannedSetsCompleted}
          </p>
          <p className="text-[11px] text-text-secondary">
            {summary.extraSetsCompleted > 0
              ? `${summary.extraSetsCompleted} extra set logged (0 steps)`
              : 'From planned sets'}
          </p>
        </Card>

        <Card className="space-y-1 text-center">
          <p className="inline-flex items-center justify-center gap-1 text-xs font-semibold text-text-secondary">
            <Clock className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            Duration
          </p>
          <p className="text-3xl font-extrabold tabular-nums text-text-main">
            {mins} min
          </p>
          <p className="text-[11px] text-text-secondary">
            Readiness: {summary.readiness}
          </p>
        </Card>
      </div>

      {/* Effort rating (FR-047) */}
      <Card className="space-y-3">
        <div className="space-y-0.5">
          <h2 className="text-sm font-bold text-text-main">
            How did that feel overall?
          </h2>
          <p className="text-xs text-text-secondary">
            Optional — helps suggest gentle updates for next time.
          </p>
        </div>

        <div
          className="grid grid-cols-3 gap-2"
          role="radiogroup"
          aria-label="Session effort"
        >
          {EFFORT_OPTIONS.map((option) => {
            const selected = selectedEffort === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => handleSelectEffort(option.id)}
                className={[
                  'flex min-h-[56px] flex-col items-center justify-center rounded-button border px-2 py-2 transition-colors',
                  selected
                    ? 'border-accent bg-accent text-accent-ink'
                    : 'border-white/[0.1] bg-white/[0.04] text-text-main hover:bg-white/[0.08]',
                ].join(' ')}
              >
                <span className="text-xs font-extrabold">{option.label}</span>
                <span
                  className={[
                    'text-[10px]',
                    selected ? 'text-accent-ink/80' : 'text-text-secondary',
                  ].join(' ')}
                >
                  {option.hint}
                </span>
              </button>
            );
          })}
        </div>

        {suggestionCount > 0 && (
          <p className="rounded-xl border border-accent/35 bg-accent/10 px-3 py-2 text-xs font-semibold text-accent">
            Added {suggestionCount} optional progression{' '}
            {suggestionCount === 1 ? 'suggestion' : 'suggestions'} on Today — you
            decide whether to accept.
          </p>
        )}
      </Card>

      <FunFactCard seed={summary.plannedSetsCompleted + mins} compact />

      <div className="space-y-2.5">
        <PrimaryButton onClick={() => navigate('/snap')}>
          <Camera className="h-4 w-4" aria-hidden="true" />
          Snap &amp; share this session
        </PrimaryButton>
        <div className="grid grid-cols-2 gap-2">
          <SecondaryButton onClick={() => navigate('/today')}>
            Back to Today
          </SecondaryButton>
          <SecondaryButton onClick={() => navigate('/toli')}>
            View Toli
          </SecondaryButton>
        </div>
      </div>
    </div>
  );
}
