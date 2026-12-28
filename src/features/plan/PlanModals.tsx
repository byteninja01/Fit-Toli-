import { useState } from 'react';
import {
  MAX_REPS,
  MAX_SETS,
  MIN_REPS,
  MIN_SETS,
  validatePlanItemEdit,
} from '../../lib/rules';
import type { Exercise, PlanItem } from '../../lib/types';
import { BottomSheet, PrimaryButton, SecondaryButton } from '../../ui';

interface SwapSheetProps {
  open: boolean;
  onClose: () => void;
  currentExercise: Exercise | null;
  alternatives: Exercise[];
  onSelect: (exerciseId: string) => void;
}

export function SwapExerciseSheet({
  open,
  onClose,
  currentExercise,
  alternatives,
  onSelect,
}: SwapSheetProps) {
  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={currentExercise ? `Swap ${currentExercise.name}` : 'Swap exercise'}
    >
      {alternatives.length === 0 ? (
        <p>
          No other exercises match this movement pattern with your current
          equipment. You can update equipment under Change preferences.
        </p>
      ) : (
        <div className="space-y-2.5">
          <p className="text-xs text-text-secondary">
            Showing alternatives with the same movement pattern (
            <span className="capitalize text-text-main">
              {currentExercise?.movementPattern}
            </span>
            ) and compatible equipment.
          </p>
          {alternatives.map((alt) => (
            <button
              key={alt.id}
              type="button"
              onClick={() => {
                onSelect(alt.id);
                onClose();
              }}
              className="flex min-h-[56px] w-full items-center gap-3 rounded-button border border-white/[0.1] bg-white/[0.03] p-3 text-left transition-colors hover:border-accent/50 hover:bg-white/[0.06]"
            >
              <img
                src={alt.image}
                alt=""
                className="h-11 w-11 shrink-0 rounded-xl border border-white/[0.08]"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-text-main">
                  {alt.name}
                </p>
                <p className="text-xs text-text-secondary">
                  {alt.targetArea} · {alt.equipment.join(', ').replace(/_/g, ' ')}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}
      <SecondaryButton fullWidth onClick={onClose}>
        Cancel
      </SecondaryButton>
    </BottomSheet>
  );
}

interface EditSheetProps {
  open: boolean;
  onClose: () => void;
  exerciseName: string;
  item: PlanItem | null;
  onSave: (next: { sets: number; repMin: number; repMax: number }) => void;
}

export function EditPlanItemSheet({
  open,
  onClose,
  exerciseName,
  item,
  onSave,
}: EditSheetProps) {
  const [sets, setSets] = useState(String(item?.sets ?? 2));
  const [repMin, setRepMin] = useState(String(item?.repMin ?? 8));
  const [repMax, setRepMax] = useState(String(item?.repMax ?? 12));
  const [error, setError] = useState<string | null>(null);

  const handleSave = () => {
    const parsed = {
      sets: Number(sets),
      repMin: Number(repMin),
      repMax: Number(repMax),
    };
    const validationError = validatePlanItemEdit(parsed);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError(null);
    onSave(parsed);
    onClose();
  };

  return (
    <BottomSheet open={open} onClose={onClose} title={`Edit ${exerciseName}`}>
      <div className="grid grid-cols-3 gap-2.5">
        <label className="space-y-1.5 text-xs font-semibold text-text-secondary">
          <span>
            Sets ({MIN_SETS}-{MAX_SETS})
          </span>
          <input
            type="number"
            min={MIN_SETS}
            max={MAX_SETS}
            value={sets}
            onChange={(event) => {
              setSets(event.target.value);
              if (error) setError(null);
            }}
            className="min-h-[48px] w-full rounded-button border border-white/[0.12] bg-white/[0.04] px-3 text-center text-base font-extrabold tabular-nums text-text-main focus:border-accent"
          />
        </label>
        <label className="space-y-1.5 text-xs font-semibold text-text-secondary">
          <span>Min reps</span>
          <input
            type="number"
            min={MIN_REPS}
            max={MAX_REPS}
            value={repMin}
            onChange={(event) => {
              setRepMin(event.target.value);
              if (error) setError(null);
            }}
            className="min-h-[48px] w-full rounded-button border border-white/[0.12] bg-white/[0.04] px-3 text-center text-base font-extrabold tabular-nums text-text-main focus:border-accent"
          />
        </label>
        <label className="space-y-1.5 text-xs font-semibold text-text-secondary">
          <span>Max reps</span>
          <input
            type="number"
            min={MIN_REPS}
            max={MAX_REPS}
            value={repMax}
            onChange={(event) => {
              setRepMax(event.target.value);
              if (error) setError(null);
            }}
            className="min-h-[48px] w-full rounded-button border border-white/[0.12] bg-white/[0.04] px-3 text-center text-base font-extrabold tabular-nums text-text-main focus:border-accent"
          />
        </label>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-xl border border-amber-300/30 bg-amber-400/10 px-3 py-2 text-xs font-semibold text-amber-100"
        >
          {error}
        </p>
      )}

      <div className="space-y-2.5">
        <PrimaryButton onClick={handleSave}>Save changes</PrimaryButton>
        <SecondaryButton fullWidth onClick={onClose}>
          Cancel
        </SecondaryButton>
      </div>
    </BottomSheet>
  );
}
