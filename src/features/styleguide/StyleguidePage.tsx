import { useState } from 'react';
import { Footprints, Sparkles } from 'lucide-react';
import {
  BottomSheet,
  Card,
  EmptyState,
  ErrorState,
  PillButton,
  PrimaryButton,
  ProgressBar,
  SampleBadge,
  SecondaryButton,
  Skeleton,
} from '../../ui';

const COLOR_TOKENS = [
  { name: 'Background', hex: '#050706', cssVar: '--color-bg' },
  { name: 'Top glow', hex: '#101A10', cssVar: '--color-glow' },
  { name: 'Card start', hex: '#0E1410', cssVar: '--color-card-start' },
  { name: 'Card end', hex: '#151F16', cssVar: '--color-card-end' },
  { name: 'Accent', hex: '#B7FF00', cssVar: '--color-accent' },
  { name: 'Accent ink', hex: '#101800', cssVar: '--color-accent-ink' },
  { name: 'Main text', hex: '#F4F7F2', cssVar: '--color-text-main' },
  { name: 'Secondary', hex: '#A4AEA5', cssVar: '--color-text-secondary' },
] as const;

export function StyleguidePage() {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [sampleSteps, setSampleSteps] = useState(8);
  const [retryCount, setRetryCount] = useState(0);
  const [showNote, setShowNote] = useState(false);

  const handleAddSampleStep = () => {
    setSampleSteps((current) => (current >= 12 ? 0 : current + 1));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-accent">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            FitToli Styleguide
          </span>
          <SampleBadge label="Foundation v0.1" />
        </div>
        <h1 className="text-[28px] font-extrabold leading-tight tracking-tight text-text-main">
          Every rep moves you forward.
        </h1>
        <p className="text-sm leading-relaxed text-text-secondary">
          Design system preview for FitToli. No app features are wired yet — every
          control below is interactive to test states, contrast, and tap targets.
        </p>
      </header>

      {/* Color tokens */}
      <section className="space-y-3" aria-labelledby="tokens-heading">
        <h2 id="tokens-heading" className="text-base font-bold text-text-main">
          Colour tokens
        </h2>
        <div className="grid grid-cols-2 gap-2.5">
          {COLOR_TOKENS.map((token) => (
            <Card key={token.cssVar} className="flex items-center gap-3 p-3">
              <span
                className="h-10 w-10 shrink-0 rounded-xl border border-white/[0.14]"
                style={{ backgroundColor: `var(${token.cssVar})` }}
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-text-main">{token.name}</p>
                <p className="font-mono text-[11px] text-text-secondary">{token.hex}</p>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Typography & Large Numbers */}
      <section className="space-y-3" aria-labelledby="type-heading">
        <div className="flex items-center justify-between gap-2">
          <h2 id="type-heading" className="text-base font-bold text-text-main">
            Typography
          </h2>
          <SampleBadge />
        </div>
        <Card className="space-y-3">
          <div>
            <p className="text-xs font-medium text-text-secondary">
              Font stack: Gilroy (Manrope fallback)
            </p>
            <p className="mt-1 text-2xl font-extrabold tracking-tight text-text-main">
              Welcome back, starter
            </p>
          </div>
          <div className="flex items-baseline gap-3 border-t border-white/[0.08] pt-3">
            <span className="text-4xl font-extrabold tabular-nums tracking-tight text-accent">
              2 / 3
            </span>
            <span className="text-sm text-text-secondary">
              sessions this week (sample)
            </span>
          </div>
        </Card>
      </section>

      {/* Buttons */}
      <section className="space-y-3" aria-labelledby="buttons-heading">
        <h2 id="buttons-heading" className="text-base font-bold text-text-main">
          Buttons (44px+ tap targets)
        </h2>
        <Card className="space-y-3">
          <PrimaryButton onClick={() => setSheetOpen(true)}>
            Open BottomSheet preview
          </PrimaryButton>
          <div className="flex flex-wrap items-center gap-2.5">
            <PillButton onClick={handleAddSampleStep}>
              +1 sample step
            </PillButton>
            <SecondaryButton onClick={() => setShowNote((prev) => !prev)}>
              {showNote ? 'Hide tone note' : 'Show tone note'}
            </SecondaryButton>
          </div>
          {showNote && (
            <p className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3 text-xs leading-relaxed text-text-secondary">
              Supportive tone only: celebrate showing up, never punish a missed day,
              and avoid medical claims.
            </p>
          )}
        </Card>
      </section>

      {/* Card & ProgressBar */}
      <section className="space-y-3" aria-labelledby="progress-heading">
        <div className="flex items-center justify-between gap-2">
          <h2 id="progress-heading" className="text-base font-bold text-text-main">
            Card &amp; ProgressBar
          </h2>
          <SampleBadge />
        </div>
        <Card className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-text-secondary">
                Toli Trail preview
              </p>
              <p className="text-lg font-extrabold text-text-main">
                Checkpoint 1
              </p>
            </div>
            <span className="text-2xl font-extrabold tabular-nums text-accent">
              {sampleSteps}
            </span>
          </div>
          <ProgressBar
            value={sampleSteps}
            max={12}
            label="Planned sets completed"
          />
        </Card>
      </section>

      {/* EmptyState */}
      <section className="space-y-3" aria-labelledby="empty-heading">
        <h2 id="empty-heading" className="text-base font-bold text-text-main">
          EmptyState
        </h2>
        <EmptyState
          icon={<Footprints className="h-5 w-5" aria-hidden="true" />}
          title="No Toli yet"
          description="Start solo with your own plan, or invite up to 4 friends whenever you feel ready."
          action={
            <PillButton onClick={() => setSheetOpen(true)} className="w-full">
              Preview action sheet
            </PillButton>
          }
        />
      </section>

      {/* ErrorState */}
      <section className="space-y-3" aria-labelledby="error-heading">
        <h2 id="error-heading" className="text-base font-bold text-text-main">
          ErrorState
        </h2>
        <ErrorState
          title="Offline right now"
          description={
            retryCount > 0
              ? `Tried reconnecting ${retryCount} ${retryCount === 1 ? 'time' : 'times'} (sample preview). Your workout stays saved locally.`
              : 'Your workout stays safe on this device. Shared Toli updates will sync once you reconnect.'
          }
          onRetry={() => setRetryCount((count) => count + 1)}
          retryLabel="Retry connection"
        />
      </section>

      {/* Skeleton */}
      <section className="space-y-3" aria-labelledby="skeleton-heading">
        <h2 id="skeleton-heading" className="text-base font-bold text-text-main">
          Skeleton
        </h2>
        <Card className="space-y-3" aria-label="Loading preview">
          <div className="flex items-center gap-3">
            <Skeleton className="h-11 w-11 shrink-0 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          </div>
          <Skeleton className="h-2.5 w-full rounded-full" />
        </Card>
      </section>

      {/* Safety disclaimer note */}
      <p className="pb-2 text-center text-[11px] leading-relaxed text-text-secondary">
        FitToli provides general fitness information only and is not medical advice.
        Stop if something hurts and ask a qualified professional.
      </p>

      {/* BottomSheet modal */}
      <BottomSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title="Ready when you are"
      >
        <p>
          This is the reusable BottomSheet component. On desktop it stays anchored to
          the centred phone frame, and Escape or tapping the backdrop closes it.
        </p>
        <PrimaryButton onClick={() => setSheetOpen(false)}>
          Got it
        </PrimaryButton>
      </BottomSheet>
    </div>
  );
}
