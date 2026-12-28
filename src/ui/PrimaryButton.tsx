import type { ButtonHTMLAttributes } from 'react';

interface PrimaryButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  fullWidth?: boolean;
}

/** Solid lime main CTA button (SRS 7.2, NFR-004 >= 44px tap target). */
export function PrimaryButton({
  className = '',
  fullWidth = true,
  type = 'button',
  ...props
}: PrimaryButtonProps) {
  return (
    <button
      type={type}
      className={[
        'inline-flex min-h-[48px] items-center justify-center gap-2 rounded-button px-5 py-3',
        'bg-accent text-sm font-bold tracking-tight text-accent-ink',
        'transition-transform active:scale-[0.98] hover:brightness-105',
        'disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:brightness-100',
        fullWidth ? 'w-full' : 'w-auto',
        className,
      ].join(' ')}
      {...props}
    />
  );
}
