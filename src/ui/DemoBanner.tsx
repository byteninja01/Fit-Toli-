import { Sparkles, X } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';

interface DemoBannerProps {
  onExitDemo: () => void;
}

const GUIDE_STEPS = [
  { label: 'Plan', to: '/plan' },
  { label: 'Today', to: '/today' },
  { label: 'Trail', to: '/toli' },
  { label: 'Snap', to: '/snap' },
  { label: 'Me', to: '/me' },
  { label: 'Rewards', to: '/rewards' },
] as const;

/**
 * Persistent top strip during Guided Demo Mode.
 * Lets evaluators jump between real interactive screens and exit cleanly with "Start for real".
 */
export function DemoBanner({ onExitDemo }: DemoBannerProps) {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <div
      role="region"
      aria-label="Guided demo navigation"
      className="mb-4 space-y-2 rounded-2xl border border-accent/35 bg-accent/10 p-2.5"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-accent">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          Demo · Sample data
        </span>
        <button
          type="button"
          onClick={onExitDemo}
          className="inline-flex min-h-[34px] items-center gap-1 rounded-full bg-accent px-3 text-[11px] font-extrabold text-accent-ink hover:brightness-105"
        >
          <X className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
          Start for real
        </button>
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-0.5">
        {GUIDE_STEPS.map((step) => {
          const active = location.pathname === step.to;
          return (
            <button
              key={step.to}
              type="button"
              onClick={() => navigate(step.to)}
              className={[
                'min-h-[32px] shrink-0 rounded-full border px-2.5 text-[11px] font-bold transition-colors',
                active
                  ? 'border-accent bg-accent/25 text-accent'
                  : 'border-white/[0.12] bg-white/[0.04] text-text-secondary hover:text-text-main',
              ].join(' ')}
            >
              {step.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
