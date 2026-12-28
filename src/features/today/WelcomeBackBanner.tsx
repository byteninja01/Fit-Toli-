import { CalendarArrowUp, HeartHandshake } from 'lucide-react';
import { Card, PillButton, SecondaryButton } from '../../ui';

interface WelcomeBackBannerProps {
  daysAway: number;
  nextOpenDayLabel: string;
  onStartShort: () => void;
  onMoveToNextDay: () => void;
}

/**
 * FR-091, FR-092, FR-093: Supportive comeback banner after 4+ inactive days.
 * Zero guilt copy, zero streak-loss warnings, offers a 10-minute session
 * or moving the workout to the next open day without doubling volume.
 */
export function WelcomeBackBanner({
  daysAway,
  nextOpenDayLabel,
  onStartShort,
  onMoveToNextDay,
}: WelcomeBackBannerProps) {
  return (
    <Card className="space-y-3 border-accent/35 bg-accent/10">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent/20 text-accent">
          <HeartHandshake className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="space-y-1">
          <h2 className="text-base font-extrabold text-text-main">
            Welcome back!
          </h2>
          <p className="text-xs leading-relaxed text-text-secondary">
            It&apos;s been {daysAway} days since your last session — every bit of
            your past progress is still right here. Ease back in with a 10-minute
            session, or slide this workout to{' '}
            <strong className="text-text-main">{nextOpenDayLabel}</strong> with no
            extra volume.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <PillButton onClick={onStartShort}>Start 10-min session</PillButton>
        <SecondaryButton onClick={onMoveToNextDay}>
          <CalendarArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
          Move to {nextOpenDayLabel}
        </SecondaryButton>
      </div>
    </Card>
  );
}
