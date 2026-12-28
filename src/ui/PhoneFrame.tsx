import type { ReactNode } from 'react';
import { BottomNav } from './BottomNav';

interface PhoneFrameProps {
  children: ReactNode;
  showNav?: boolean;
}

/**
 * Mobile-first layout container (360px+) that renders inside a centred
 * phone-width frame on tablet and laptop screens (SRS NFR-002).
 */
export function PhoneFrame({ children, showNav = true }: PhoneFrameProps) {
  return (
    <div className="min-h-dvh w-full bg-[#030403] sm:flex sm:justify-center sm:px-4 sm:py-6">
      <div
        className={[
          'fittoli-app-surface relative flex min-h-dvh w-full flex-col overflow-x-hidden',
          'sm:min-h-[calc(100dvh-3rem)] sm:max-w-[430px] sm:rounded-[34px]',
          'sm:border sm:border-white/[0.1] sm:shadow-[0_24px_80px_rgba(0,0,0,0.75)]',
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
    </div>
  );
}
