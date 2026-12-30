import { CalendarDays, Home, User, Users } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { isStandaloneAppMode } from '../lib/appMode';

const NAV_ITEMS = [
  { to: '/today', label: 'Today', icon: Home },
  { to: '/plan', label: 'Plan', icon: CalendarDays },
  { to: '/toli', label: 'Toli', icon: Users },
  { to: '/me', label: 'Me', icon: User },
] as const;

/** Floating, rounded, glass bottom navigation bar (SRS 7.2, 11.1). */
export function BottomNav() {
  const standalone = isStandaloneAppMode();

  return (
    <div
      className={[
        'pointer-events-none fixed bottom-0 left-1/2 z-40 w-full max-w-[430px] -translate-x-1/2 px-4 pb-[max(1rem,env(safe-area-inset-bottom))]',
        standalone ? '' : 'sm:bottom-6',
      ].join(' ')}
    >
      <nav
        aria-label="Primary navigation"
        className="pointer-events-auto fittoli-glass-nav flex items-center justify-between gap-1 rounded-[24px] p-1.5 shadow-[0_12px_32px_rgba(0,0,0,0.55)]"
      >
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              [
                'flex min-h-[48px] flex-1 flex-col items-center justify-center gap-0.5 rounded-[18px] px-2 py-1.5 text-[11px] font-semibold transition-colors',
                isActive
                  ? 'bg-accent/15 text-accent'
                  : 'text-text-secondary hover:bg-white/[0.05] hover:text-text-main',
              ].join(' ')
            }
          >
            {({ isActive }) => (
              <>
                <Icon
                  className="h-[19px] w-[19px]"
                  strokeWidth={isActive ? 2.4 : 1.9}
                  aria-hidden="true"
                />
                <span>{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
