import { useState } from 'react';
import {
  ArrowLeftRight,
  CheckCircle2,
  Clock,
  Pencil,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { requestPlanProposal } from '../../lib/aiPlanClient';
import { EXERCISE_MAP, EXERCISES } from '../../lib/exercises';
import {
  estimateSessionMinutes,
  getSwapAlternatives,
} from '../../lib/rules';
import {
  getStoredActivePlan,
  getStoredDraftPlan,
  getStoredPreferences,
  setStoredActivePlan,
  setStoredDraftPlan,
} from '../../lib/storage';
import { enqueueSyncMutation } from '../../lib/syncQueue';
import type { PlanItem, WorkoutPlan } from '../../lib/types';
import {
  Card,
  EmptyState,
  PillButton,
  PrimaryButton,
  SampleBadge,
  SecondaryButton,
} from '../../ui';
import { AiPlanSheet } from './AiPlanSheet';
import { EditPlanItemSheet, SwapExerciseSheet } from './PlanModals';

interface PlanTarget {
  dayIndex: number;
  itemIndex: number;
}

/**
 * FR-030 to FR-036: Plan preview, swap by movement pattern, edit sets/reps,
 * and explicit acceptance. No plan becomes active until accepted.
 */
export function PlanPage() {
  const navigate = useNavigate();
  const preferences = getStoredPreferences();
  const [draftPlan, setDraftPlan] = useState<WorkoutPlan | null>(() =>
    getStoredDraftPlan(),
  );
  const [activePlan, setActivePlan] = useState<WorkoutPlan | null>(() =>
    getStoredActivePlan(),
  );
  const [selectedDayIndex, setSelectedDayIndex] = useState(0);
  const [swapTarget, setSwapTarget] = useState<PlanTarget | null>(null);
  const [editTarget, setEditTarget] = useState<PlanTarget | null>(null);
  const [acceptedNotice, setAcceptedNotice] = useState(false);
  const [aiSheetMode, setAiSheetMode] = useState<'build' | 'adjust' | null>(null);
  const [aiNotice, setAiNotice] = useState<string | null>(null);

  const displayedPlan = draftPlan ?? activePlan;
  const isDraft = Boolean(draftPlan);

  if (!preferences || !displayedPlan) {
    return (
      <div className="space-y-5">
        <header className="space-y-1">
          <h1 className="text-[28px] font-extrabold tracking-tight text-text-main">
            Plan
          </h1>
          <p className="text-sm text-text-secondary">
            Answer 4 quick questions to build your weekly plan.
          </p>
        </header>
        <EmptyState
          title="No plan yet"
          description="Your rules-based plan works offline with no AI required. You'll preview and edit it before accepting."
          action={
            <PillButton
              onClick={() => navigate('/onboarding')}
              className="w-full"
            >
              Start 4-step setup
            </PillButton>
          }
        />
      </div>
    );
  }

  const safeDayIndex = Math.min(selectedDayIndex, Math.max(0, displayedPlan.days.length - 1));
  const currentDay = displayedPlan.days[safeDayIndex];

  const persistWorkingCopy = (updater: (plan: WorkoutPlan) => WorkoutPlan) => {
    const base = draftPlan ?? {
      ...displayedPlan,
      version: (activePlan?.version ?? 0) + 1,
      acceptedAt: null,
    };
    const next = updater(base);
    setDraftPlan(next);
    setStoredDraftPlan(next);
    setAcceptedNotice(false);
  };

  const handleSwapSelect = (newExerciseId: string) => {
    if (!swapTarget) return;
    persistWorkingCopy((plan) => ({
      ...plan,
      days: plan.days.map((day, dIdx) => {
        if (dIdx !== swapTarget.dayIndex) return day;
        const nextItems = day.items.map((item, iIdx) =>
          iIdx === swapTarget.itemIndex
            ? { ...item, exerciseId: newExerciseId }
            : item,
        );
        return {
          ...day,
          items: nextItems,
          estimatedMinutes: estimateSessionMinutes(nextItems, EXERCISE_MAP),
        };
      }),
    }));
  };

  const handleEditSave = (nextValues: {
    sets: number;
    repMin: number;
    repMax: number;
  }) => {
    if (!editTarget) return;
    persistWorkingCopy((plan) => ({
      ...plan,
      days: plan.days.map((day, dIdx) => {
        if (dIdx !== editTarget.dayIndex) return day;
        const nextItems = day.items.map((item, iIdx) =>
          iIdx === editTarget.itemIndex ? { ...item, ...nextValues } : item,
        );
        return {
          ...day,
          items: nextItems,
          estimatedMinutes: estimateSessionMinutes(nextItems, EXERCISE_MAP),
        };
      }),
    }));
  };

  const handleAcceptPlan = () => {
    const now = new Date().toISOString();
    const accepted: WorkoutPlan = {
      ...displayedPlan,
      acceptedAt: now,
    };
    setActivePlan(accepted);
    setDraftPlan(null);
    setStoredActivePlan(accepted);
    setStoredDraftPlan(null);
    setAcceptedNotice(true);
    setAiNotice(null);

    enqueueSyncMutation({
      clientMutationId: `plan:${accepted.id}:v${accepted.version}`,
      entity: 'plan',
      action: 'upsert',
      payload: {
        version: accepted.version,
        week_json: { days: accepted.days },
        source: accepted.source,
        reason: accepted.reason,
        accepted_at: accepted.acceptedAt,
      },
    });
  };

  const handleRejectDraft = () => {
    setDraftPlan(null);
    setStoredDraftPlan(null);
    setAiNotice('Proposal rejected. Your previous active plan is unchanged.');
  };

  const handleAiProposal = async (note?: string) => {
    const nextVersion = (activePlan?.version ?? 0) + 1;
    const result = await requestPlanProposal({
      preferences,
      note,
      nextVersion,
    });
    setDraftPlan(result.plan);
    setStoredDraftPlan(result.plan);
    setSelectedDayIndex(0);
    setAcceptedNotice(false);
    setAiNotice(
      result.notice ??
        'AI-assisted proposal ready below — review and accept or reject.',
    );
  };

  const swapItem: PlanItem | undefined = swapTarget
    ? displayedPlan.days[swapTarget.dayIndex]?.items[swapTarget.itemIndex]
    : undefined;
  const swapExercise = swapItem ? EXERCISE_MAP[swapItem.exerciseId] ?? null : null;
  const swapAlternatives = swapExercise
    ? getSwapAlternatives(swapExercise.id, preferences, EXERCISES)
    : [];

  const editItem: PlanItem | undefined = editTarget
    ? displayedPlan.days[editTarget.dayIndex]?.items[editTarget.itemIndex]
    : undefined;
  const editExercise = editItem ? EXERCISE_MAP[editItem.exerciseId] ?? null : null;

  return (
    <div className="space-y-5">
      <header className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <SampleBadge
              label={
                isDraft
                  ? 'Draft · Not active yet'
                  : `Active · v${displayedPlan.version}`
              }
            />
            <span className="rounded-full border border-accent/30 bg-accent/10 px-2.5 py-0.5 text-[11px] font-bold text-accent">
              {displayedPlan.source === 'ai' ? 'AI-assisted plan' : 'Standard plan'}
            </span>
          </div>
          <button
            type="button"
            onClick={() => navigate('/onboarding')}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold text-text-secondary hover:text-text-main"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            Preferences
          </button>
        </div>

        <h1 className="text-[28px] font-extrabold tracking-tight text-text-main">
          {isDraft ? 'Preview your plan' : 'Your weekly plan'}
        </h1>
        <p className="text-sm leading-relaxed text-text-secondary">
          {displayedPlan.reason}
        </p>
      </header>

      {acceptedNotice && (
        <Card className="flex items-center gap-2.5 border-accent/40 bg-accent/10 py-3">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
          <p className="text-xs font-bold text-text-main">
            Plan accepted and active. You&apos;re ready for your first session!
          </p>
        </Card>
      )}

      {aiNotice && (
        <Card className="border-white/[0.12] bg-white/[0.04] py-3">
          <p className="text-xs leading-relaxed text-text-secondary">{aiNotice}</p>
        </Card>
      )}

      {/* AI Build / Adjust controls (FR-037, FR-038, FR-130, FR-131) */}
      <div className="flex gap-2">
        <SecondaryButton
          className="flex-1 text-xs"
          onClick={() => setAiSheetMode('build')}
        >
          <Sparkles className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
          Build with AI
        </SecondaryButton>
        <SecondaryButton
          className="flex-1 text-xs"
          onClick={() => setAiSheetMode('adjust')}
        >
          Adjust my week
        </SecondaryButton>
      </div>

      {/* Day switcher */}
      <div
        className="flex gap-2 overflow-x-auto pb-1"
        role="tablist"
        aria-label="Workout days"
      >
        {displayedPlan.days.map((day, index) => {
          const active = index === safeDayIndex;
          return (
            <button
              key={day.dayNumber}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedDayIndex(index)}
              className={[
                'min-h-[44px] shrink-0 rounded-full border px-4 text-xs font-bold transition-colors',
                active
                  ? 'border-accent bg-accent text-accent-ink'
                  : 'border-white/[0.1] bg-white/[0.04] text-text-secondary hover:text-text-main',
              ].join(' ')}
            >
              Day {day.dayNumber}
            </button>
          );
        })}
      </div>

      {currentDay && (
        <section className="space-y-3" aria-label={`Day ${currentDay.dayNumber}`}>
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-extrabold text-text-main">
              {currentDay.title}
            </h2>
            <span className="inline-flex items-center gap-1 text-xs font-bold tabular-nums text-text-secondary">
              <Clock className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
              ~{currentDay.estimatedMinutes} min
            </span>
          </div>

          <div className="space-y-3">
            {currentDay.items.map((item, itemIndex) => {
              const ex = EXERCISE_MAP[item.exerciseId];
              if (!ex) return null;

              const repLabel =
                ex.movementPattern === 'walking' ||
                ex.movementPattern === 'mobility'
                  ? `${item.sets} × short block`
                  : `${item.sets} sets × ${item.repMin}–${item.repMax} reps`;

              return (
                <Card key={`${currentDay.dayNumber}-${itemIndex}-${ex.id}`} className="space-y-3">
                  <div className="flex items-start gap-3">
                    <img
                      src={ex.image}
                      alt=""
                      className="h-14 w-14 shrink-0 rounded-xl border border-white/[0.08]"
                    />
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <p className="text-sm font-extrabold text-text-main">
                        {ex.name}
                      </p>
                      <p className="text-xs font-bold tabular-nums text-accent">
                        {repLabel}
                      </p>
                      <p className="text-[11px] text-text-secondary">
                        {ex.targetArea} · Rest {ex.restSeconds}s
                      </p>
                    </div>
                  </div>

                  <ul className="space-y-1 border-t border-white/[0.08] pt-2.5 text-xs leading-relaxed text-text-secondary">
                    {ex.cues.map((cue, cueIndex) => (
                      <li key={cueIndex} className="flex gap-2">
                        <span className="text-accent" aria-hidden="true">
                          •
                        </span>
                        <span>{cue}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="flex gap-2">
                    <SecondaryButton
                      className="flex-1 text-xs"
                      onClick={() =>
                        setSwapTarget({ dayIndex: safeDayIndex, itemIndex })
                      }
                    >
                      <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
                      Swap
                    </SecondaryButton>
                    <SecondaryButton
                      className="flex-1 text-xs"
                      onClick={() =>
                        setEditTarget({ dayIndex: safeDayIndex, itemIndex })
                      }
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      Edit sets/reps
                    </SecondaryButton>
                  </div>
                </Card>
              );
            })}
          </div>
        </section>
      )}

      {isDraft ? (
        <div className="space-y-2.5">
          <PrimaryButton onClick={handleAcceptPlan}>
            Accept plan
          </PrimaryButton>
          {activePlan && (
            <SecondaryButton fullWidth onClick={handleRejectDraft}>
              Reject proposal
            </SecondaryButton>
          )}
        </div>
      ) : (
        <PrimaryButton onClick={() => navigate('/today')}>
          Back to Today
        </PrimaryButton>
      )}

      <p className="text-center text-[11px] leading-relaxed text-text-secondary">
        Exercise guidance is adapted from free-exercise-db (Unlicense). General
        fitness info only — stop if something hurts and ask a qualified
        professional.
      </p>

      <SwapExerciseSheet
        open={Boolean(swapTarget)}
        onClose={() => setSwapTarget(null)}
        currentExercise={swapExercise}
        alternatives={swapAlternatives}
        onSelect={handleSwapSelect}
      />

      <EditPlanItemSheet
        key={editTarget ? `${editTarget.dayIndex}-${editTarget.itemIndex}-${editItem?.exerciseId}` : 'closed'}
        open={Boolean(editTarget)}
        onClose={() => setEditTarget(null)}
        exerciseName={editExercise?.name ?? 'exercise'}
        item={editItem ?? null}
        onSave={handleEditSave}
      />

      <AiPlanSheet
        open={aiSheetMode !== null}
        mode={aiSheetMode ?? 'build'}
        onClose={() => setAiSheetMode(null)}
        onRequest={handleAiProposal}
      />
    </div>
  );
}
