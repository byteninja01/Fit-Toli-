import type { ReactNode } from 'react';
import { Inbox } from 'lucide-react';
import { Card } from './Card';

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: ReactNode;
  action?: ReactNode;
}

/** Supportive empty state (SRS 11.3) — no guilt wording. */
export function EmptyState({ title, description, icon, action }: EmptyStateProps) {
  return (
    <Card className="flex flex-col items-center gap-3 py-8 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/[0.09] bg-white/[0.04] text-accent">
        {icon ?? <Inbox className="h-5 w-5" aria-hidden="true" />}
      </div>
      <div className="space-y-1">
        <h3 className="text-base font-bold text-text-main">{title}</h3>
        <p className="max-w-[260px] text-sm leading-relaxed text-text-secondary">
          {description}
        </p>
      </div>
      {action && <div className="mt-1 w-full max-w-[240px]">{action}</div>}
    </Card>
  );
}
