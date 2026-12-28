interface SkeletonProps {
  className?: string;
}

/** Loading shimmer placeholder (SRS 11.3). */
export function Skeleton({ className = 'h-4 w-full' }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={['fittoli-skeleton rounded-lg', className].join(' ')}
    />
  );
}
