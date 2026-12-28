interface ProgressBarProps {
  /** Value between 0 and max. */
  value: number;
  max?: number;
  label?: string;
  showValue?: boolean;
  className?: string;
}

/** Accessible progress bar with numeric text so meaning never relies on colour alone (NFR-005). */
export function ProgressBar({
  value,
  max = 100,
  label,
  showValue = true,
  className = '',
}: ProgressBarProps) {
  const safeMax = max > 0 ? max : 1;
  const clamped = Math.min(Math.max(value, 0), safeMax);
  const percent = Math.round((clamped / safeMax) * 100);

  return (
    <div className={['w-full space-y-2', className].join(' ')}>
      {(label || showValue) && (
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-medium text-text-secondary">{label ?? 'Progress'}</span>
          {showValue && (
            <span className="font-bold tabular-nums text-text-main">
              {clamped} of {safeMax} ({percent}%)
            </span>
          )}
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-label={label ?? 'Progress'}
        className="h-2.5 w-full overflow-hidden rounded-full bg-white/[0.08]"
      >
        <div
          className="h-full rounded-full bg-accent transition-[width] duration-300 ease-out"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
