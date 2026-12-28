interface SampleBadgeProps {
  label?: string;
}

/** Visible label for sample / demo data (SRS FR-006, FR-066, R-07). */
export function SampleBadge({ label = 'Sample data' }: SampleBadgeProps) {
  return (
    <span className="inline-flex items-center rounded-full border border-white/[0.14] bg-white/[0.06] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-text-secondary">
      {label}
    </span>
  );
}
