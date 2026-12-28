import { useState } from 'react';
import { BottomSheet, PrimaryButton, SecondaryButton } from '../../ui';

interface CreateToliSheetProps {
  open: boolean;
  onClose: () => void;
  onCreate: (name: string) => Promise<void>;
}

export function CreateToliSheet({
  open,
  onClose,
  onCreate,
}: CreateToliSheetProps) {
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async () => {
    if (name.trim().length < 2) {
      setError('Enter a name with at least 2 characters.');
      return;
    }
    setError(null);
    setBusy(true);
    try {
      await onCreate(name);
      setName('');
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create Toli.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <BottomSheet open={open} onClose={onClose} title="Create a Toli">
      <p>
        Start a small circle of 2–5 friends. You&apos;ll get a private invite link
        to share — no public profiles or stranger matching.
      </p>
      <div className="space-y-1.5">
        <label
          htmlFor="toli-name-input"
          className="block text-xs font-bold uppercase tracking-wider text-text-secondary"
        >
          Toli name
        </label>
        <input
          id="toli-name-input"
          type="text"
          maxLength={40}
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (error) setError(null);
          }}
          placeholder="e.g. Morning Crew"
          className="min-h-[48px] w-full rounded-button border border-white/[0.12] bg-white/[0.04] px-4 text-sm text-text-main placeholder:text-text-secondary/60 focus:border-accent"
        />
      </div>
      {error && (
        <p
          role="alert"
          className="rounded-xl border border-amber-300/30 bg-amber-400/10 px-3 py-2 text-xs font-semibold text-amber-100"
        >
          {error}
        </p>
      )}
      <div className="space-y-2">
        <PrimaryButton onClick={handleSubmit} disabled={busy}>
          {busy ? 'Creating...' : 'Create Toli'}
        </PrimaryButton>
        <SecondaryButton fullWidth onClick={onClose} disabled={busy}>
          Cancel
        </SecondaryButton>
      </div>
    </BottomSheet>
  );
}

interface JoinToliSheetProps {
  open: boolean;
  onClose: () => void;
  initialCode?: string;
  onJoin: (code: string) => Promise<void>;
}

export function JoinToliSheet({
  open,
  onClose,
  initialCode = '',
  onJoin,
}: JoinToliSheetProps) {
  const [code, setCode] = useState(initialCode);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async () => {
    if (code.trim().length < 4) {
      setError('Paste the invite code shared by your friend.');
      return;
    }
    setError(null);
    setBusy(true);
    try {
      await onJoin(code);
      setCode('');
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not join Toli.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <BottomSheet open={open} onClose={onClose} title="Join a Toli">
      <p>
        Enter your friend&apos;s invite code. Tolis hold up to 5 active members so
        everyone&apos;s footprints stay visible.
      </p>
      <div className="space-y-1.5">
        <label
          htmlFor="toli-code-input"
          className="block text-xs font-bold uppercase tracking-wider text-text-secondary"
        >
          Invite code
        </label>
        <input
          id="toli-code-input"
          type="text"
          value={code}
          onChange={(e) => {
            setCode(e.target.value.toUpperCase());
            if (error) setError(null);
          }}
          placeholder="e.g. A7K9M2P4Q8"
          className="min-h-[48px] w-full rounded-button border border-white/[0.12] bg-white/[0.04] px-4 font-mono text-sm uppercase tracking-wider text-text-main placeholder:text-text-secondary/60 focus:border-accent"
        />
      </div>
      {error && (
        <p
          role="alert"
          className="rounded-xl border border-amber-300/30 bg-amber-400/10 px-3 py-2 text-xs font-semibold text-amber-100"
        >
          {error}
        </p>
      )}
      <div className="space-y-2">
        <PrimaryButton onClick={handleSubmit} disabled={busy}>
          {busy ? 'Joining...' : 'Join Toli'}
        </PrimaryButton>
        <SecondaryButton fullWidth onClick={onClose} disabled={busy}>
          Cancel
        </SecondaryButton>
      </div>
    </BottomSheet>
  );
}

interface LeaveToliSheetProps {
  open: boolean;
  onClose: () => void;
  toliName: string;
  onConfirm: () => Promise<void>;
}

export function LeaveToliSheet({
  open,
  onClose,
  toliName,
  onConfirm,
}: LeaveToliSheetProps) {
  const [busy, setBusy] = useState(false);

  const handleConfirm = async () => {
    setBusy(true);
    try {
      await onConfirm();
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <BottomSheet open={open} onClose={onClose} title={`Leave ${toliName}?`}>
      <p>
        Your previously earned Trail steps stay in the group&apos;s journey as{' '}
        <strong className="text-text-main">Past member</strong> so the Trail total
        never goes backwards, while your identity is removed.
      </p>
      <div className="space-y-2">
        <PrimaryButton onClick={handleConfirm} disabled={busy}>
          {busy ? 'Leaving...' : 'Yes, leave Toli'}
        </PrimaryButton>
        <SecondaryButton fullWidth onClick={onClose} disabled={busy}>
          Stay in Toli
        </SecondaryButton>
      </div>
    </BottomSheet>
  );
}
