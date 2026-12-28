import { AlertCircle } from 'lucide-react';
import { Card } from './Card';
import { SecondaryButton } from './SecondaryButton';

interface ErrorStateProps {
  title?: string;
  description: string;
  onRetry?: () => void;
  retryLabel?: string;
}

/** Non-alarming, recoverable error state (SRS 10.1, 11.3). */
export function ErrorState({
  title = 'Something paused',
  description,
  onRetry,
  retryLabel = 'Try again',
}: ErrorStateProps) {
  return (
    <Card role="alert" className="flex flex-col items-center gap-3 py-7 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full border border-amber-300/25 bg-amber-400/10 text-amber-200">
        <AlertCircle className="h-5 w-5" aria-hidden="true" />
      </div>
      <div className="space-y-1">
        <h3 className="text-base font-bold text-text-main">{title}</h3>
        <p className="max-w-[270px] text-sm leading-relaxed text-text-secondary">
          {description}
        </p>
      </div>
      {onRetry && (
        <SecondaryButton onClick={onRetry} className="mt-1">
          {retryLabel}
        </SecondaryButton>
      )}
    </Card>
  );
}
