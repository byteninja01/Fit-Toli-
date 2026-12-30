import { useState } from 'react';
import { RefreshCw, Sparkles } from 'lucide-react';
import { FUN_FACTS, getFunFactBySeed } from '../data/funFacts';
import { Card } from './Card';

interface FunFactCardProps {
  /** Optional initial seed (e.g. day of month or session length). */
  seed?: number;
  compact?: boolean;
  className?: string;
}

/**
 * Bite-sized, light-hearted fitness trivia card shown between workouts.
 * Purely fun general trivia — never medical claims (FR-004, NFR-014).
 */
export function FunFactCard({
  seed,
  compact = false,
  className = '',
}: FunFactCardProps) {
  const [index, setIndex] = useState<number>(() => {
    const initial =
      typeof seed === 'number'
        ? seed
        : new Date().getDate() + new Date().getMonth() * 3;
    return Math.abs(Math.floor(initial)) % FUN_FACTS.length;
  });

  const fact = getFunFactBySeed(index);

  const handleNext = () => {
    setIndex((current) => (current + 1) % FUN_FACTS.length);
  };

  return (
    <Card
      className={[
        'border-accent/20 bg-gradient-to-br from-[#121D13] to-[#0E1410]',
        compact ? 'space-y-2 p-3.5' : 'space-y-2.5',
        className,
      ].join(' ')}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-accent">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          Fun fitness fact · #{index + 1}/{FUN_FACTS.length}
        </span>
        <button
          type="button"
          onClick={handleNext}
          className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-white/[0.12] bg-white/[0.04] px-2.5 text-[11px] font-bold text-text-main hover:bg-white/[0.09] active:scale-95"
          aria-label="Show another fun fact"
        >
          <RefreshCw className="h-3 w-3 text-accent" aria-hidden="true" />
          Next
        </button>
      </div>
      <p
        className={[
          'leading-relaxed text-text-main',
          compact ? 'text-xs' : 'text-[13px]',
        ].join(' ')}
      >
        {fact.text}
      </p>
    </Card>
  );
}
