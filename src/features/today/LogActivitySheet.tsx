import { useState, type FormEvent } from 'react';
import { addActivityLog } from '../../lib/activityStorage';
import { SPORT_INTERESTS, getSportLabel } from '../../lib/identity';
import type { ActivityLogEntry, EffortOption, SportInterestId } from '../../lib/types';
import { BottomSheet, PrimaryButton, SecondaryButton } from '../../ui';

interface LogActivitySheetProps {
  open: boolean;
  onClose: () => void;
  defaultSport?: SportInterestId;
  onSaved: (entry: ActivityLogEntry) => void;
}

const DURATION_PRESETS = [15, 30, 45, 60, 90] as const;
const EFFORTS: Array<{ id: EffortOption; label: string }> = [
  { id: 'easy', label: 'Easy' },
  { id: 'ok', label: 'Just right' },
  { id: 'hard', label: 'Challenging' },
];

/**
 * Quick 2-tap logger for non-gym sports & everyday movement
 * (badminton, cricket, running, walking, cycling, football, yoga, swimming, etc.).
 */
export function LogActivitySheet({
  open,
  onClose,
  defaultSport = 'running',
  onSaved,
}: LogActivitySheetProps) {
  const [sport, setSport] = useState<SportInterestId>(defaultSport);
  const [durationMinutes, setDurationMinutes] = useState<number>(30);
  const [effort, setEffort] = useState<EffortOption>('ok');
  const [note, setNote] = useState('');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const entry = addActivityLog({
      sport,
      title: `${getSportLabel(sport)} session`,
      durationMinutes,
      effort,
      note: note.trim() ? note.trim().slice(0, 120) : undefined,
    });
    setNote('');
    onSaved(entry);
    onClose();
  };

  return (
    <BottomSheet open={open} onClose={onClose} title="Log a sport or activity">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-text-secondary">
            What did you play or do?
          </p>
          <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Sport">
            {SPORT_INTERESTS.map((item) => {
              const selected = sport === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setSport(item.id)}
                  className={[
                    'inline-flex min-h-[40px] items-center gap-1 rounded-full border px-3 text-xs font-bold transition-colors',
                    selected
                      ? 'border-accent bg-accent text-accent-ink'
                      : 'border-white/[0.12] bg-white/[0.04] text-text-main hover:bg-white/[0.08]',
                  ].join(' ')}
                >
                  <span aria-hidden="true">{item.emoji}</span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-text-secondary">
            Duration (minutes)
          </p>
          <div className="grid grid-cols-5 gap-1.5">
            {DURATION_PRESETS.map((mins) => {
              const selected = durationMinutes === mins;
              return (
                <button
                  key={mins}
                  type="button"
                  onClick={() => setDurationMinutes(mins)}
                  className={[
                    'min-h-[44px] rounded-button border text-xs font-extrabold tabular-nums transition-colors',
                    selected
                      ? 'border-accent bg-accent text-accent-ink'
                      : 'border-white/[0.1] bg-white/[0.04] text-text-main hover:bg-white/[0.08]',
                  ].join(' ')}
                >
                  {mins}m
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-text-secondary">
            How did it feel?
          </p>
          <div className="grid grid-cols-3 gap-2">
            {EFFORTS.map((opt) => {
              const selected = effort === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setEffort(opt.id)}
                  className={[
                    'min-h-[44px] rounded-button border text-xs font-bold transition-colors',
                    selected
                      ? 'border-accent bg-accent/15 text-accent'
                      : 'border-white/[0.1] bg-white/[0.04] text-text-main hover:bg-white/[0.08]',
                  ].join(' ')}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="fittoli-activity-note"
            className="block text-xs font-bold uppercase tracking-wider text-text-secondary"
          >
            Quick note (optional)
          </label>
          <input
            id="fittoli-activity-note"
            type="text"
            maxLength={120}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g. Won 2 badminton games with friends!"
            className="min-h-[44px] w-full rounded-button border border-white/[0.12] bg-white/[0.04] px-3.5 text-xs text-text-main placeholder:text-text-secondary/60 focus:border-accent"
          />
        </div>

        <div className="space-y-2 pt-1">
          <PrimaryButton type="submit">Save activity</PrimaryButton>
          <SecondaryButton fullWidth onClick={onClose}>
            Cancel
          </SecondaryButton>
        </div>
      </form>
    </BottomSheet>
  );
}
