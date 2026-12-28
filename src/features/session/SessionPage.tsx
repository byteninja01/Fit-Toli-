import { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Flag,
  Plus,
  ShieldAlert,
  Timer,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { EXERCISE_MAP } from '../../lib/exercises';
import {
  addCompletedSession,
  getActiveSession,
  getCompletedSessions,
  getLastLoggedValuesForExercise,
  saveActiveSession,
  setLastSummarySession,
} from '../../lib/sessionStorage';
import { enqueueSyncMutation, flushSyncQueue } from '../../lib/syncQueue';
import type {
  ActiveSessionState,
  CompletedSessionRecord,
  LoggedSet,
} from '../../lib/types';
import {
  BottomSheet,
  Card,
  EmptyState,
  PillButton,
  PrimaryButton,
  ProgressBar,
  SecondaryButton,
} from '../../ui';

/**
 * FR-041 to FR-046, FR-053, NFR-007, NFR-015:
 * One exercise per screen, prefilled values, one-tap set completion,
 * double-tap guard, rest timer, optional pain prompt, early finish,
 * and instant local persistence on every tap.
 */
export function SessionPage() {
  const navigate = useNavigate();
  const [session, setSession] = useState<ActiveSessionState | null>(() =>
    getActiveSession(),
  );
  const [restSecondsLeft, setRestSecondsLeft] = useState(0);
  const [painSheetOpen, setPainSheetOpen] = useState(false);
  const [finishSheetOpen, setFinishSheetOpen] = useState(false);
  const [customReps, setCustomReps] = useState<Record<string, string>>({});
  const [customWeights, setCustomWeights] = useState<Record<string, string>>({});
  const [elapsedSeconds, setElapsedSeconds] = useState(() => {
    const existing = getActiveSession();
    if (!existing) return 0;
    return Math.max(
      0,
      Math.floor((Date.now() - new Date(existing.startedAt).getTime()) / 1000),
    );
  });

  // In-flight lock ref prevents rapid double-taps from creating duplicate logs (NFR-015).
  const lockedKeysRef = useRef<Set<string>>(new Set());
  const completedHistory = getCompletedSessions();

  // Session elapsed timer
  useEffect(() => {
    if (!session || session.status !== 'in_progress') return;
    const id = window.setInterval(() => {
      setElapsedSeconds(
        Math.max(
          0,
          Math.floor((Date.now() - new Date(session.startedAt).getTime()) / 1000),
        ),
      );
    }, 1000);
    return () => window.clearInterval(id);
  }, [session]);

  // Rest countdown timer
  useEffect(() => {
    if (restSecondsLeft <= 0) return;
    const id = window.setTimeout(() => {
      setRestSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearTimeout(id);
  }, [restSecondsLeft]);

  if (!session || session.status !== 'in_progress') {
    return (
      <div className="space-y-5">
        <EmptyState
          title="No active workout"
          description="Pick your next session from Today whenever you're ready."
          action={
            <PillButton className="w-full" onClick={() => navigate('/today')}>
              Go to Today
            </PillButton>
          }
        />
      </div>
    );
  }

  const safeIndex = Math.min(
    session.currentExerciseIndex,
    Math.max(0, session.items.length - 1),
  );
  const currentItem = session.items[safeIndex];
  const exercise = currentItem ? EXERCISE_MAP[currentItem.exerciseId] : undefined;

  if (!currentItem || !exercise) {
    return null;
  }

  const previous = getLastLoggedValuesForExercise(
    currentItem.exerciseId,
    completedHistory,
  );
  const defaultReps = previous?.reps ?? currentItem.repMin;
  const defaultWeight = previous?.weight ?? 0;

  const updateSession = (next: ActiveSessionState) => {
    setSession(next);
    saveActiveSession(next);
  };

  const getSetKey = (setNo: number) =>
    `${session.id}:${currentItem.exerciseId}:${setNo}`;

  const handleCompleteSet = (setNo: number, planned: boolean) => {
    const setKey = getSetKey(setNo);
    if (lockedKeysRef.current.has(setKey)) return;
    if (session.loggedSets.some((s) => s.setKey === setKey)) return;

    lockedKeysRef.current.add(setKey);

    const parsedReps = Number(customReps[setKey] ?? defaultReps);
    const reps = Number.isFinite(parsedReps)
      ? Math.min(20, Math.max(1, Math.round(parsedReps)))
      : defaultReps;

    const rawWeight = customWeights[setKey];
    const parsedWeight =
      rawWeight !== undefined && rawWeight !== '' ? Number(rawWeight) : defaultWeight;
    const weight =
      Number.isFinite(parsedWeight) && parsedWeight >= 0 ? parsedWeight : null;

    const newLog: LoggedSet = {
      setKey,
      exerciseId: currentItem.exerciseId,
      setNo,
      planned,
      completed: true,
      reps,
      weight,
      completedAt: new Date().toISOString(),
    };

    const next: ActiveSessionState = {
      ...session,
      loggedSets: [...session.loggedSets, newLog],
    };

    updateSession(next);
    setRestSecondsLeft(exercise.restSeconds);

    // Enqueue idempotent set log sync (same clientMutationId never duplicates)
    enqueueSyncMutation({
      clientMutationId: `set_log:${setKey}`,
      entity: 'set_log',
      action: 'upsert',
      payload: {
        session_id: session.id,
        exercise_id: newLog.exerciseId,
        set_no: newLog.setNo,
        planned: newLog.planned,
        completed: true,
        reps: newLog.reps,
        weight: newLog.weight,
        completed_at: newLog.completedAt,
      },
    });
    void flushSyncQueue();

    window.setTimeout(() => {
      lockedKeysRef.current.delete(setKey);
    }, 500);
  };

  const handleUpdateLoggedSet = (
    setKey: string,
    field: 'reps' | 'weight',
    rawValue: string,
  ) => {
    if (field === 'reps') {
      setCustomReps((prev) => ({ ...prev, [setKey]: rawValue }));
    } else {
      setCustomWeights((prev) => ({ ...prev, [setKey]: rawValue }));
    }

    const exists = session.loggedSets.some((s) => s.setKey === setKey);
    if (!exists) return;

    const num = Number(rawValue);
    if (!Number.isFinite(num)) return;

    const nextLogs = session.loggedSets.map((s) => {
      if (s.setKey !== setKey) return s;
      if (field === 'reps') {
        return { ...s, reps: Math.min(20, Math.max(1, Math.round(num))) };
      }
      return { ...s, weight: num >= 0 ? num : null };
    });

    updateSession({ ...session, loggedSets: nextLogs });
  };

  const handleMoveExercise = (delta: number) => {
    const nextIndex = Math.min(
      Math.max(0, safeIndex + delta),
      session.items.length - 1,
    );
    updateSession({ ...session, currentExerciseIndex: nextIndex });
    setRestSecondsLeft(0);
  };

  const handleFinishSession = () => {
    const endedAt = new Date().toISOString();
    const durationSeconds = Math.max(
      1,
      Math.floor((new Date(endedAt).getTime() - new Date(session.startedAt).getTime()) / 1000),
    );
    const plannedSetsCompleted = session.loggedSets.filter(
      (s) => s.planned && s.completed,
    ).length;
    const extraSetsCompleted = session.loggedSets.filter(
      (s) => !s.planned && s.completed,
    ).length;

    const record: CompletedSessionRecord = {
      id: session.id,
      planId: session.planId,
      planVersion: session.planVersion,
      dayIndex: session.dayIndex,
      dayTitle: session.dayTitle,
      readiness: session.readiness,
      effort: null,
      isShort: session.isShort,
      startedAt: session.startedAt,
      endedAt,
      durationSeconds,
      plannedSetsCompleted,
      extraSetsCompleted,
      loggedSets: session.loggedSets,
    };

    addCompletedSession(record);
    setLastSummarySession(record);
    saveActiveSession(null);

    enqueueSyncMutation({
      clientMutationId: `session:${record.id}:done`,
      entity: 'session',
      action: 'upsert',
      payload: {
        id: record.id,
        started_at: record.startedAt,
        ended_at: record.endedAt,
        readiness: record.readiness,
        is_short: record.isShort,
        duration_seconds: record.durationSeconds,
        status: 'completed',
      },
    });
    void flushSyncQueue();

    navigate('/session/summary', { replace: true });
  };

  const plannedSetNumbers = Array.from(
    { length: currentItem.sets },
    (_, i) => i + 1,
  );
  const completedCount = session.loggedSets.filter((s) => s.planned && s.completed).length;
  const totalPlannedSets = session.items.reduce((sum, item) => sum + item.sets, 0);
  const extraSetNo = currentItem.sets + 1;
  const extraSetLogged = session.loggedSets.some(
    (s) => s.setKey === getSetKey(extraSetNo),
  );

  const mins = Math.floor(elapsedSeconds / 60);
  const secs = elapsedSeconds % 60;

  return (
    <div className="space-y-4">
      {/* Top session bar */}
      <header className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-white/[0.04] px-3 py-1 text-xs font-bold tabular-nums text-text-secondary">
            <Timer className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            {mins}:{String(secs).padStart(2, '0')}
          </span>
          <button
            type="button"
            onClick={() => setFinishSheetOpen(true)}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-white/[0.12] bg-white/[0.04] px-3.5 text-xs font-bold text-text-main hover:bg-white/[0.08]"
          >
            <Flag className="h-3.5 w-3.5" aria-hidden="true" />
            Finish early
          </button>
        </div>

        <ProgressBar
          value={completedCount}
          max={totalPlannedSets}
          label={`Exercise ${safeIndex + 1} of ${session.items.length} · ${session.dayTitle}`}
        />
      </header>

      {/* Active exercise card */}
      <Card className="space-y-4">
        <div className="flex items-center gap-3.5">
          <img
            src={exercise.image}
            alt=""
            className="h-16 w-16 shrink-0 rounded-2xl border border-white/[0.1]"
          />
          <div className="min-w-0 flex-1">
            <h1 className="text-xl font-extrabold leading-tight text-text-main">
              {exercise.name}
            </h1>
            <p className="mt-0.5 text-xs font-bold text-accent">
              {currentItem.sets} sets × {currentItem.repMin}–{currentItem.repMax} reps
            </p>
            <p className="text-[11px] text-text-secondary">
              {exercise.targetArea} · Rest {exercise.restSeconds}s
            </p>
          </div>
        </div>

        <ul className="space-y-1 border-t border-white/[0.08] pt-3 text-xs leading-relaxed text-text-secondary">
          {exercise.cues.map((cue, idx) => (
            <li key={idx} className="flex gap-2">
              <span className="text-accent" aria-hidden="true">•</span>
              <span>{cue}</span>
            </li>
          ))}
        </ul>

        {/* Rest timer banner */}
        {restSecondsLeft > 0 && (
          <div className="flex items-center justify-between gap-2 rounded-xl border border-accent/35 bg-accent/10 px-3.5 py-2.5">
            <span className="text-xs font-bold tabular-nums text-accent">
              Rest: {restSecondsLeft}s
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setRestSecondsLeft((s) => s + 15)}
                className="min-h-[36px] rounded-full border border-white/[0.14] bg-white/[0.06] px-3 text-[11px] font-bold text-text-main"
              >
                +15s
              </button>
              <button
                type="button"
                onClick={() => setRestSecondsLeft(0)}
                className="min-h-[36px] rounded-full border border-white/[0.14] bg-white/[0.06] px-3 text-[11px] font-bold text-text-secondary"
              >
                Skip
              </button>
            </div>
          </div>
        )}

        {/* Set rows */}
        <div className="space-y-2.5">
          {plannedSetNumbers.map((setNo) => {
            const setKey = getSetKey(setNo);
            const logged = session.loggedSets.find((s) => s.setKey === setKey);
            const repsValue =
              customReps[setKey] ?? String(logged?.reps ?? defaultReps);
            const weightValue =
              customWeights[setKey] ??
              String(logged?.weight ?? defaultWeight);

            return (
              <div
                key={setKey}
                className={[
                  'flex items-center gap-2 rounded-xl border p-2.5',
                  logged
                    ? 'border-accent/40 bg-accent/10'
                    : 'border-white/[0.09] bg-white/[0.03]',
                ].join(' ')}
              >
                <span className="w-10 shrink-0 text-xs font-extrabold tabular-nums text-text-secondary">
                  Set {setNo}
                </span>
                <input
                  type="number"
                  min={1}
                  max={20}
                  aria-label={`Set ${setNo} reps`}
                  value={repsValue}
                  onChange={(e) =>
                    handleUpdateLoggedSet(setKey, 'reps', e.target.value)
                  }
                  className="min-h-[44px] w-16 rounded-lg border border-white/[0.12] bg-bg/80 px-2 text-center text-sm font-bold tabular-nums text-text-main"
                />
                <input
                  type="number"
                  min={0}
                  step="0.5"
                  aria-label={`Set ${setNo} weight in kg (optional)`}
                  placeholder="kg"
                  value={weightValue}
                  onChange={(e) =>
                    handleUpdateLoggedSet(setKey, 'weight', e.target.value)
                  }
                  className="min-h-[44px] w-16 rounded-lg border border-white/[0.12] bg-bg/80 px-2 text-center text-sm font-bold tabular-nums text-text-main"
                />
                <button
                  type="button"
                  disabled={Boolean(logged)}
                  onClick={() => handleCompleteSet(setNo, true)}
                  className={[
                    'inline-flex min-h-[44px] flex-1 items-center justify-center gap-1 rounded-button text-xs font-extrabold transition-colors',
                    logged
                      ? 'bg-accent/25 text-accent'
                      : 'bg-accent text-accent-ink hover:brightness-105 active:scale-[0.98]',
                  ].join(' ')}
                >
                  {logged ? (
                    <>
                      <Check className="h-4 w-4" strokeWidth={3} aria-hidden="true" />
                      Done
                    </>
                  ) : (
                    'Done'
                  )}
                </button>
              </div>
            );
          })}
          <p className="text-[11px] text-text-secondary">
            Values are prefilled (reps / optional kg). Tap <strong>Done</strong>{' '}
            once to log — extra edits never block you.
          </p>
        </div>

        {/* Optional unplanned extra set (adds 0 Trail steps, FR-070) */}
        <div className="flex items-center justify-between gap-2 border-t border-white/[0.08] pt-3">
          <button
            type="button"
            disabled={extraSetLogged}
            onClick={() => handleCompleteSet(extraSetNo, false)}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-white/[0.1] bg-white/[0.03] px-3.5 text-xs font-semibold text-text-secondary hover:text-text-main disabled:opacity-50"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            {extraSetLogged ? 'Extra set logged (0 Trail steps)' : 'Log extra set (0 Trail steps)'}
          </button>

          <button
            type="button"
            onClick={() => setPainSheetOpen(true)}
            className="inline-flex min-h-[44px] items-center gap-1 px-2 text-xs font-semibold text-amber-200 underline-offset-4 hover:underline"
          >
            <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
            Pain?
          </button>
        </div>
      </Card>

      {/* Exercise navigation */}
      <div className="flex gap-2.5">
        <SecondaryButton
          disabled={safeIndex === 0}
          onClick={() => handleMoveExercise(-1)}
          className="px-4"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          Prev
        </SecondaryButton>

        {safeIndex < session.items.length - 1 ? (
          <PrimaryButton onClick={() => handleMoveExercise(1)}>
            Next exercise
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </PrimaryButton>
        ) : (
          <PrimaryButton onClick={handleFinishSession}>
            Finish workout
          </PrimaryButton>
        )}
      </div>

      {/* FR-053: Optional pain/discomfort safety sheet (no diagnosis) */}
      <BottomSheet
        open={painSheetOpen}
        onClose={() => setPainSheetOpen(false)}
        title="Feeling pain or discomfort?"
      >
        <p>
          Stop this exercise right away. FitToli cannot diagnose injuries or
          provide medical advice — please consult a qualified healthcare or
          fitness professional before trying this movement again.
        </p>
        <div className="space-y-2.5">
          <PrimaryButton onClick={handleFinishSession}>
            End workout safely
          </PrimaryButton>
          <SecondaryButton fullWidth onClick={() => setPainSheetOpen(false)}>
            Close
          </SecondaryButton>
        </div>
      </BottomSheet>

      {/* FR-044: Early finish confirmation */}
      <BottomSheet
        open={finishSheetOpen}
        onClose={() => setFinishSheetOpen(false)}
        title="Finish session early?"
      >
        <p>
          All {completedCount} completed planned{' '}
          {completedCount === 1 ? 'set' : 'sets'} will stay saved and count
          toward your progress. Incomplete sets won&apos;t be counted.
        </p>
        <div className="space-y-2.5">
          <PrimaryButton onClick={handleFinishSession}>
            Save &amp; finish
          </PrimaryButton>
          <SecondaryButton fullWidth onClick={() => setFinishSheetOpen(false)}>
            Keep going
          </SecondaryButton>
        </div>
      </BottomSheet>
    </div>
  );
}
