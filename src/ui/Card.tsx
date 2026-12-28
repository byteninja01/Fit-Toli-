import type { HTMLAttributes } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  padded?: boolean;
}

/** Surface card (#0E1410 to #151F16, white 9% border, 18px radius). */
export function Card({
  className = '',
  padded = true,
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={['fittoli-card', padded ? 'p-4' : '', className].join(' ')}
      {...props}
    >
      {children}
    </div>
  );
}
