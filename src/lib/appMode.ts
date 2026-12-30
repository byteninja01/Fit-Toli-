/**
 * Detects whether FitToli is running as a standalone mobile/APK app
 * (Capacitor native shell or explicit ?mode=app query param).
 * When true, desktop side panels stay hidden even on landscape screens.
 */
export function isStandaloneAppMode(): boolean {
  if (typeof window === 'undefined') return false;

  const params = new URLSearchParams(window.location.search);
  if (params.get('mode') === 'app') return true;

  const cap = (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } })
    .Capacitor;
  return Boolean(cap?.isNativePlatform?.());
}
