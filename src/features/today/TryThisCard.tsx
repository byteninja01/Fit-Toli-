import { Sparkles, X } from 'lucide-react';
import type { TryThisSuggestion } from '../../lib/tryThis';
import { Card } from '../../ui';

interface TryThisCardProps {
  suggestion: TryThisSuggestion;
  onDismiss: () => void;
}

/**
 * FR-024, FR-101, FR-102: Optional "Try this today" variation with a short "why".
 * Never silently replaces the user's accepted plan.
 */
export function TryThisCard({ suggestion, onDismiss }: TryThisCardProps) {
  const { exercise, why } = suggestion;

  return (
    <Card className="space-y-2.5 border-white/[0.12]">
      <div className="flex items-start justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-accent">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          Try this today (optional)
        </span>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss suggestion"
          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-text-secondary hover:bg-white/[0.08] hover:text-text-main"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="flex items-center gap-3">
        <img
          src={exercise.image}
          alt=""
          className="h-12 w-12 shrink-0 rounded-xl border border-white/[0.08]"
        />
        <div className="min-w-0">
          <p className="truncate text-sm font-extrabold text-text-main">
            {exercise.name}
          </p>
          <p className="text-[11px] text-text-secondary">
            {exercise.targetArea} · {exercise.equipment.join(', ').replace(/_/g, ' ')}
          </p>
        </div>
      </div>

      <p className="text-xs leading-relaxed text-text-secondary">{why}</p>
    </Card>
  );
}
