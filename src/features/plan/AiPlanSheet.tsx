import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { BottomSheet, PrimaryButton, SecondaryButton } from '../../ui';

interface AiPlanSheetProps {
  open: boolean;
  mode: 'build' | 'adjust';
  onClose: () => void;
  onRequest: (note?: string) => Promise<void>;
}

/**
 * FR-037, FR-038, FR-131: Lets the user trigger "Build with AI" or
 * "Adjust my week" with an optional 200-char note treated strictly as data.
 */
export function AiPlanSheet({
  open,
  mode,
  onClose,
  onRequest,
}: AiPlanSheetProps) {
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async () => {
    setBusy(true);
    try {
      await onRequest(note.trim() || undefined);
      setNote('');
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={mode === 'adjust' ? 'Adjust my week' : 'Build with AI'}
    >
      <p>
        {mode === 'adjust'
          ? 'Share a short scheduling or equipment note (for example: "only dumbbells" or "busy week"). You will preview and accept or reject every proposed change.'
          : 'FitToli sends only your workout preferences and allowed exercise IDs — never your nickname or personal details. If AI is unavailable, you get a Standard plan.'}
      </p>

      <div className="space-y-1.5">
        <label
          htmlFor="ai-plan-note"
          className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-text-secondary"
        >
          <span>Optional note</span>
          <span className="tabular-nums">{note.length}/200</span>
        </label>
        <textarea
          id="ai-plan-note"
          rows={3}
          maxLength={200}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder={
            mode === 'adjust'
              ? 'e.g. Only dumbbells available this week'
              : 'e.g. Prefer shorter warm-up movements'
          }
          className="w-full resize-none rounded-button border border-white/[0.12] bg-white/[0.04] px-3.5 py-2.5 text-sm text-text-main placeholder:text-text-secondary/60 focus:border-accent"
        />
      </div>

      <div className="space-y-2">
        <PrimaryButton onClick={handleSubmit} disabled={busy}>
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          {busy
            ? 'Generating proposal...'
            : mode === 'adjust'
              ? 'Propose adjusted week'
              : 'Generate AI proposal'}
        </PrimaryButton>
        <SecondaryButton fullWidth onClick={onClose} disabled={busy}>
          Cancel
        </SecondaryButton>
      </div>
    </BottomSheet>
  );
}
