import type { StrengthPoint, WeeklyBarPoint } from '../../lib/progressStats';

interface ConsistencyChartProps {
  bars: WeeklyBarPoint[];
}

/** Simple accessible SVG bar chart for weekly session consistency. */
export function ConsistencyChart({ bars }: ConsistencyChartProps) {
  const maxVal = Math.max(1, ...bars.map((b) => Math.max(b.sessions, b.target)));

  return (
    <div className="space-y-2">
      <div
        className="flex h-28 items-end justify-between gap-2 pt-2"
        role="img"
        aria-label="Weekly consistency bar chart for the last 6 weeks"
      >
        {bars.map((bar) => {
          const heightPct = Math.round((bar.sessions / maxVal) * 100);
          const metTarget = bar.sessions >= bar.target;
          return (
            <div
              key={bar.weekStartIso}
              className="flex h-full flex-1 flex-col items-center justify-end gap-1.5"
            >
              <span className="text-[10px] font-bold tabular-nums text-text-secondary">
                {bar.sessions}
              </span>
              <div className="relative flex h-full w-full items-end overflow-hidden rounded-lg bg-white/[0.06]">
                <div
                  className={[
                    'w-full rounded-lg transition-all duration-300',
                    metTarget ? 'bg-accent' : 'bg-accent/45',
                  ].join(' ')}
                  style={{ height: `${bar.sessions > 0 ? Math.max(12, heightPct) : 0}%` }}
                />
              </div>
              <span className="text-[10px] tabular-nums text-text-secondary">
                {bar.label}
              </span>
            </div>
          );
        })}
      </div>
      <p className="text-[11px] text-text-secondary">
        Local Mon–Sun weeks. Bright lime bars reached your planned weekly target.
      </p>
    </div>
  );
}

interface StrengthChartProps {
  exerciseName: string;
  points: StrengthPoint[];
}

/** Simple progression chart showing top reps or weight across real logged sessions. */
export function StrengthChart({ exerciseName, points }: StrengthChartProps) {
  const hasWeight = points.some((p) => p.topWeight > 0);
  const maxVal = Math.max(
    1,
    ...points.map((p) => (hasWeight ? p.topWeight : p.topReps)),
  );

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="truncate font-bold text-text-main">{exerciseName}</span>
        <span className="shrink-0 text-[11px] text-text-secondary">
          {hasWeight ? 'Top weight (kg)' : 'Top reps'}
        </span>
      </div>
      <div
        className="flex h-24 items-end justify-between gap-2 pt-2"
        role="img"
        aria-label={`Progression chart for ${exerciseName}`}
      >
        {points.map((pt, idx) => {
          const val = hasWeight ? pt.topWeight : pt.topReps;
          const heightPct = Math.round((val / maxVal) * 100);
          return (
            <div
              key={`${pt.dateLabel}-${idx}`}
              className="flex h-full flex-1 flex-col items-center justify-end gap-1"
            >
              <span className="text-[10px] font-bold tabular-nums text-accent">
                {hasWeight ? `${val}kg` : val}
              </span>
              <div className="flex h-full w-full items-end overflow-hidden rounded-lg bg-white/[0.06]">
                <div
                  className="w-full rounded-lg bg-accent/80 transition-all duration-300"
                  style={{ height: `${Math.max(14, heightPct)}%` }}
                />
              </div>
              <span className="text-[10px] tabular-nums text-text-secondary">
                {pt.dateLabel}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
