import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { resetAllUserData } from '../../lib/identity';
import { getPendingSyncCount } from '../../lib/syncQueue';
import type { UserProfile } from '../../lib/types';
import {
  BottomSheet,
  Card,
  PrimaryButton,
  SampleBadge,
  SecondaryButton,
} from '../../ui';

interface MePageProps {
  profile: UserProfile;
  onReset: () => void;
}

/**
 * FR-002 & FR-005: Profile identity & "Reset my data" with explicit confirmation.
 */
export function MePage({ profile, onReset }: MePageProps) {
  const navigate = useNavigate();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [resetting, setResetting] = useState(false);
  const pendingSync = getPendingSyncCount();

  const handleConfirmReset = async () => {
    setResetting(true);
    try {
      await resetAllUserData();
      setConfirmOpen(false);
      onReset();
      navigate('/welcome', { replace: true });
    } finally {
      setResetting(false);
    }
  };

  return (
    <div className="space-y-5">
      <header className="space-y-1">
        <h1 className="text-[28px] font-extrabold tracking-tight text-text-main">
          Me
        </h1>
        <p className="text-sm text-text-secondary">
          Your anonymous FitToli identity and local sync status.
        </p>
      </header>

      <Card className="flex items-center gap-4">
        <div
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-xl font-extrabold text-[#101800] ring-2 ring-white/15"
          style={{ backgroundColor: profile.avatar_colour }}
          aria-hidden="true"
        >
          {profile.nickname.charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0 flex-1 space-y-1">
          <p className="truncate text-lg font-extrabold text-text-main">
            {profile.nickname}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <SampleBadge
              label={
                profile.identity_source === 'supabase'
                  ? 'Anonymous cloud'
                  : 'Local device only'
              }
            />
            {pendingSync > 0 && (
              <span className="text-xs font-medium text-text-secondary">
                {pendingSync} queued to sync
              </span>
            )}
          </div>
        </div>
      </Card>

      <Card className="space-y-3">
        <h2 className="text-sm font-bold text-text-main">Data &amp; privacy</h2>
        <p className="text-xs leading-relaxed text-text-secondary">
          FitToli stores only your nickname, avatar colour, and workout records —
          no real name, email, date of birth, or body measurements. Clearing
          browser storage or switching devices may create a new anonymous
          identity.
        </p>
        <SecondaryButton fullWidth onClick={() => setConfirmOpen(true)}>
          Reset my data
        </SecondaryButton>
      </Card>

      <PrimaryButton onClick={() => navigate('/styleguide')}>
        Open styleguide
      </PrimaryButton>

      <BottomSheet
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Reset my data?"
      >
        <p>
          This removes your nickname, preferences, and local records from this
          browser and returns you to the welcome screen. If you joined a squad,
          past Trail steps stay as &ldquo;Past member&rdquo; so the group never
          loses progress.
        </p>
        <div className="space-y-2.5">
          <PrimaryButton onClick={handleConfirmReset} disabled={resetting}>
            {resetting ? 'Resetting...' : 'Yes, reset my data'}
          </PrimaryButton>
          <SecondaryButton
            fullWidth
            onClick={() => setConfirmOpen(false)}
            disabled={resetting}
          >
            Cancel
          </SecondaryButton>
        </div>
      </BottomSheet>
    </div>
  );
}
