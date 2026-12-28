import type { ButtonHTMLAttributes } from 'react';

interface SecondaryButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  fullWidth?: boolean;
}

/** Subtle dark secondary action button with thin light border. */
export function SecondaryButton({
  className = '',
  fullWidth = false,
  type = 'button',
  ...props
}: SecondaryButtonProps) {
  return (
    <button
      type={type}
      className={[
        'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-button px-4 py-2.5',
        'bg-white/[0.04] text-sm font-semibold text-text-main',
        'border border-white/[0.14]',
        'transition-colors hover:bg-white/[0.08] active:scale-[0.98]',
        'disabled:cursor-not-allowed disabled:opacity-45',
        fullWidth ? 'w-full' : 'w-auto',
        className,
      ].join(' ')}
      {...props}
    />
  );
}
