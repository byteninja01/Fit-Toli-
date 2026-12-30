import { useEffect, useState, type ReactNode } from 'react';
import { BookOpen, Sparkles } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { isStandaloneAppMode } from '../lib/appMode';
import { getScreenGuide } from '../lib/screenGuides';
import { BottomNav } from './BottomNav';

interface PhoneFrameProps {
  children: ReactNode;
  showNav?: boolean;
}

/**
 * Dual-mode layout container:
 * 1. Standalone mobile / APK (or < 1024px): clean mobile app only.
 * 2. Landscape desktop website (lg:+): 3-column showcase —
 *    Left: How to use the active feature | Center: Live FitToli App | Right: Use & Fayda.
 */
export function PhoneFrame({ children, showNav = true }: PhoneFrameProps) {
  const location = useLocation();
  const [standalone] = useState(() => isStandaloneAppMode());
  const guide = getScreenGuide(location.pathname);

  useEffect(() => {
    if (standalone) {
      document.documentElement.dataset.appMode = 'standalone';
    } else {
      delete document.documentElement.dataset.appMode;
    }
  }, [standalone]);

  const phoneShell = (
    <div
      className={[
        'fittoli-app-surface relative flex min-h-dvh w-full flex-col overflow-x-hidden',
        !standalone
          ? 'sm:min-h-[calc(100dvh-3rem)] sm:max-w-[430px] sm:rounded-[34px] sm:border sm:border-white/[0.1] sm:shadow-[0_24px_80px_rgba(0,0,0,0.75)] lg:min-h-[760px] lg:h-[calc(100dvh-3rem)] lg:max-h-[900px] lg:overflow-y-auto'
          : '',
      ].join(' ')}
    >
      <main
        className={[
          'flex-1 px-4 pt-6',
          showNav ? 'pb-28' : 'pb-8',
        ].join(' ')}
      >
        {children}
      </main>
      {showNav && <BottomNav />}
    </div>
  );

  // Standalone APK / ?mode=app: pure mobile app with zero side panels
  if (standalone) {
    return <div className="min-h-dvh w-full bg-bg">{phoneShell}</div>;
  }

  return (
    <div className="min-h-dvh w-full bg-[#030403] sm:px-4 sm:py-6 lg:px-6 xl:px-10">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col items-center lg:grid lg:grid-cols-[1fr_430px_1fr] lg:items-start lg:gap-8 xl:gap-12">
        {/* LEFT COLUMN (desktop landscape only): How to use this feature */}
        <aside
          aria-label="How to use this feature"
          className="hidden lg:sticky lg:top-6 lg:block"
        >
          <div className="fittoli-card space-y-4 p-6">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-accent">
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                How to use
              </span>
              <span className="rounded-full border border-white/[0.12] bg-white/[0.04] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-text-secondary">
                {guide.badge}
              </span>
            </div>

            <div>
              <p className="text-xs font-semibold text-text-secondary">
                Active screen
              </p>
              <h2 className="text-2xl font-extrabold tracking-tight text-text-main">
                {guide.screenName}
              </h2>
            </div>

            <ol className="space-y-3 text-sm leading-relaxed text-text-secondary">
              {guide.howToUse.map((step, idx) => (
                <li key={idx} className="flex gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent/15 text-xs font-extrabold tabular-nums text-accent">
                    {idx + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>

            <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3.5 text-xs leading-relaxed text-text-secondary">
              <strong className="text-text-main">Tip:</strong> {guide.quickTip}
            </div>

            <p className="text-[11px] text-text-secondary/80">
              Bundling as APK? Open with <code>?mode=app</code> or Capacitor to
              run standalone with zero side panels.
            </p>
          </div>
        </aside>

        {/* CENTER COLUMN: Live interactive FitToli App */}
        <div className="w-full sm:flex sm:justify-center lg:sticky lg:top-6">
          {phoneShell}
        </div>

        {/* RIGHT COLUMN (desktop landscape only): Use & Fayda */}
        <aside
          aria-label="Use and benefits"
          className="hidden lg:sticky lg:top-6 lg:block"
        >
          <div className="fittoli-card space-y-4 p-6">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-accent">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Use &amp; Fayda
              </span>
              <span className="rounded-full border border-accent/30 bg-accent/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-accent">
                Why it hits
              </span>
            </div>

            <div>
              <p className="text-xs font-semibold text-text-secondary">
                FitToli · Every rep moves you forward
              </p>
              <h2 className="text-2xl font-extrabold tracking-tight text-text-main">
                {guide.faydaHeadline}
              </h2>
            </div>

            <ul className="space-y-3 text-sm leading-relaxed text-text-secondary">
              {guide.faydaPoints.map((point, idx) => (
                <li key={idx} className="flex gap-2.5">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            <div className="rounded-xl border border-accent/25 bg-accent/10 p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-accent">
                Real talk (Gen-Z take)
              </p>
              <p className="mt-1 text-sm font-semibold leading-snug text-text-main">
                &ldquo;{guide.genzTake}&rdquo;
              </p>
            </div>

            <p className="text-[11px] leading-relaxed text-text-secondary/80">
              General fitness information only — not medical advice. Sample/demo
              data is always clearly labelled.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
