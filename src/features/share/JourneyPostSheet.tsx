import { useState } from 'react';
import { Copy, Share2 } from 'lucide-react';
import { BottomSheet, PrimaryButton, SecondaryButton } from '../../ui';

interface JourneyPostSheetProps {
  open: boolean;
  onClose: () => void;
  draftText: string;
}

/**
 * FR-087: Editable journey post drafted from real logs.
 * Copy or share only — nothing is ever published automatically.
 */
export function JourneyPostSheet({
  open,
  onClose,
  draftText,
}: JourneyPostSheetProps) {
  const [text, setText] = useState(draftText);
  const [status, setStatus] = useState<string | null>(null);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setStatus('Copied to clipboard!');
      window.setTimeout(() => setStatus(null), 2500);
    } catch {
      setStatus('Select and copy the text above.');
    }
  };

  const handleShare = async () => {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: 'My FitToli Journey', text });
        setStatus('Shared!');
        return;
      } catch {
        // Fallback to copy
      }
    }
    await handleCopy();
  };

  return (
    <BottomSheet open={open} onClose={onClose} title="Draft journey post">
      <p>
        Drafted strictly from your real logged sessions. Edit freely — nothing
        is ever posted automatically.
      </p>
      <textarea
        rows={5}
        value={text}
        onChange={(e) => setText(e.target.value)}
        aria-label="Editable journey post draft"
        className="w-full resize-none rounded-button border border-white/[0.12] bg-white/[0.04] px-3.5 py-3 text-sm leading-relaxed text-text-main focus:border-accent"
      />
      {status && (
        <p role="status" className="text-center text-xs font-bold text-accent">
          {status}
        </p>
      )}
      <div className="space-y-2">
        <PrimaryButton onClick={() => void handleShare()}>
          <Share2 className="h-4 w-4" aria-hidden="true" />
          Share text
        </PrimaryButton>
        <SecondaryButton fullWidth onClick={() => void handleCopy()}>
          <Copy className="h-4 w-4" aria-hidden="true" />
          Copy text
        </SecondaryButton>
      </div>
    </BottomSheet>
  );
}
