import type { ButtonHTMLAttributes } from 'react';

/** Compact lime pill button for small inline actions (NFR-004 >= 44px height). */
export function PillButton({
  className = '',
  type = 'button',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type={type}
      className={[
        'inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full px-5 py-2',
        'bg-accent text-xs font-bold tracking-tight text-accent-ink',
        'transition-transform active:scale-[0.97] hover:brightness-105',
        'disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:brightness-100',
        className,
      ].join(' ')}
      {...props}
    />
  );
}
