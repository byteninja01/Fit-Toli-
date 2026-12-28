import { useNavigate } from 'react-router-dom';
import type { UserProfile } from '../../lib/types';
import { Card, PrimaryButton, SampleBadge } from '../../ui';

interface PlaceholderPageProps {
  title: string;
  srsRef: string;
  description: string;
  profile?: UserProfile;
}

/**
 * Temporary shell route before full workout/plan features are built.
 * Keeps BottomNav links live with zero dead buttons and displays consistent identity (FR-002).
 */
export function PlaceholderPage({
  title,
  srsRef,
  description,
  profile,
}: PlaceholderPageProps) {
  const navigate = useNavigate();

  return (
    <div className="space-y-5">
      <header className="flex items-start justify-between gap-3">
        <div className="space-y-2">
          <SampleBadge label={`Shell route · ${srsRef}`} />
          <h1 className="text-[28px] font-extrabold tracking-tight text-text-main">
            {title}
          </h1>
          <p className="text-sm leading-relaxed text-text-secondary">
            {profile ? `Hi ${profile.nickname} — ${description}` : description}
          </p>
        </div>
        {profile && (
          <div
            className="mt-6 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-extrabold text-[#101800]"
            style={{ backgroundColor: profile.avatar_colour }}
            aria-label={`${profile.nickname} avatar`}
          >
            {profile.nickname.charAt(0).toUpperCase()}
          </div>
        )}
      </header>

      <Card className="space-y-4">
        <p className="text-sm leading-relaxed text-text-secondary">
          This screen is ready for the next build milestone. Your anonymous
          profile is saved and synced automatically when online.
        </p>
        <PrimaryButton onClick={() => navigate('/styleguide')}>
          Open styleguide
        </PrimaryButton>
      </Card>
    </div>
  );
}
