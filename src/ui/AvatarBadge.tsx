import {
  Dumbbell,
  Flame,
  Footprints,
  HeartPulse,
  Mountain,
  Trophy,
  Wind,
  Zap,
} from 'lucide-react';
import type { AvatarLogoId } from '../lib/types';

interface AvatarBadgeProps {
  nickname: string;
  colour: string;
  logo?: AvatarLogoId;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AvatarBadgeProps['size']>, string> = {
  sm: 'h-9 w-9 text-xs',
  md: 'h-11 w-11 text-sm',
  lg: 'h-12 w-12 text-lg',
  xl: 'h-14 w-14 text-xl',
};

const ICON_SIZES: Record<NonNullable<AvatarBadgeProps['size']>, string> = {
  sm: 'h-4 w-4',
  md: 'h-5 w-5',
  lg: 'h-6 w-6',
  xl: 'h-7 w-7',
};

export function renderAvatarLogoIcon(
  logo: AvatarLogoId,
  className = 'h-5 w-5',
) {
  const props = { className, strokeWidth: 2.4, 'aria-hidden': true as const };
  switch (logo) {
    case 'flame':
      return <Flame {...props} />;
    case 'dumbbell':
      return <Dumbbell {...props} />;
    case 'zap':
      return <Zap {...props} />;
    case 'footprints':
      return <Footprints {...props} />;
    case 'trophy':
      return <Trophy {...props} />;
    case 'heart_pulse':
      return <HeartPulse {...props} />;
    case 'wind':
      return <Wind {...props} />;
    case 'mountain':
      return <Mountain {...props} />;
  }
}

/**
 * Reusable circular avatar badge showing the user's chosen fitness logo
 * (or their nickname initial as a fallback).
 */
export function AvatarBadge({
  nickname,
  colour,
  logo,
  size = 'md',
  className = '',
}: AvatarBadgeProps) {
  return (
    <div
      className={[
        'flex shrink-0 items-center justify-center rounded-full font-extrabold text-[#101800] ring-2 ring-white/15',
        SIZE_CLASSES[size],
        className,
      ].join(' ')}
      style={{ backgroundColor: colour }}
      aria-label={`${nickname} avatar`}
    >
      {logo
        ? renderAvatarLogoIcon(logo, ICON_SIZES[size])
        : (nickname.trim().charAt(0) || 'F').toUpperCase()}
    </div>
  );
}
