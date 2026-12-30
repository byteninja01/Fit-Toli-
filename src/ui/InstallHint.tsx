import { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const DISMISS_KEY = 'fittoli:v1:install_hint_dismissed';

/**
 * Subtle, dismissible PWA install hint shown only when the browser fires
 * beforeinstallprompt (never blocks the app or acts like a landing page).
 */
export function InstallHint() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [dismissed, setDismissed] = useState(() => {
    try {
      return window.localStorage.getItem(DISMISS_KEY) === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const handler = (event: Event) => {
      event.preventDefault();
      setDeferred(event as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  if (!deferred || dismissed) return null;

  const handleInstall = async () => {
    await deferred.prompt();
    setDeferred(null);
  };

  const handleDismiss = () => {
    setDismissed(true);
    try {
      window.localStorage.setItem(DISMISS_KEY, 'true');
    } catch {
      // Ignore storage errors.
    }
  };

  return (
    <div className="mb-3 flex items-center justify-between gap-2 rounded-2xl border border-white/[0.1] bg-white/[0.04] px-3 py-2 text-xs">
      <button
        type="button"
        onClick={() => void handleInstall()}
        className="inline-flex min-h-[36px] items-center gap-1.5 font-bold text-text-main hover:text-accent"
      >
        <Download className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
        Install FitToli on home screen
      </button>
      <button
        type="button"
        onClick={handleDismiss}
        aria-label="Dismiss install hint"
        className="inline-flex h-8 w-8 items-center justify-center rounded-full text-text-secondary hover:bg-white/[0.08]"
      >
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
