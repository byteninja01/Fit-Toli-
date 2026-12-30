import { useEffect, useRef, useState } from 'react';
import { Download, Share2 } from 'lucide-react';
import { BottomSheet, PrimaryButton, SecondaryButton } from '../../ui';

interface ShareCardData {
  nickname: string;
  avatarColour: string;
  sessionsCount: number;
  trailSteps: number;
  weeksCompleted: number;
  longestRun: number;
}

interface ShareCardSheetProps {
  open: boolean;
  onClose: () => void;
  data: ShareCardData;
}

type CardFormat = 'square' | 'story';

/**
 * FR-085 & AT-016: Canvas PNG share card (Story 1080×1920 & Square 1080×1080).
 * User previews and toggles every field. Zero body data, weight, or location ever.
 */
export function ShareCardSheet({ open, onClose, data }: ShareCardSheetProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [format, setFormat] = useState<CardFormat>('square');
  const [showNickname, setShowNickname] = useState(true);
  const [showSessions, setShowSessions] = useState(true);
  const [showTrail, setShowTrail] = useState(true);
  const [showWeeks, setShowWeeks] = useState(true);
  const [showStreak, setShowStreak] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = 1080;
    const height = format === 'story' ? 1920 : 1080;
    canvas.width = width;
    canvas.height = height;

    // Background + top glow matching FitToli theme tokens
    ctx.fillStyle = '#050706';
    ctx.fillRect(0, 0, width, height);

    const glow = ctx.createRadialGradient(
      width / 2,
      0,
      40,
      width / 2,
      0,
      height * 0.65,
    );
    glow.addColorStop(0, '#101A10');
    glow.addColorStop(1, 'rgba(5, 7, 6, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    // Inner card border
    const pad = 76;
    const cardY = format === 'story' ? 260 : 90;
    const cardH = format === 'story' ? 1400 : 900;
    ctx.fillStyle = '#0E1410';
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(pad, cardY, width - pad * 2, cardH, 48);
    ctx.fill();
    ctx.stroke();

    // Brand header
    ctx.fillStyle = '#B7FF00';
    ctx.font = '800 34px Manrope, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('FITTOLI', width / 2, cardY + 110);

    ctx.fillStyle = '#F4F7F2';
    ctx.font = '800 58px Manrope, sans-serif';
    ctx.fillText('Every rep moves', width / 2, cardY + 205);
    ctx.fillText('you forward.', width / 2, cardY + 275);

    let cursorY = cardY + 375;

    if (showNickname) {
      ctx.fillStyle = data.avatarColour;
      ctx.beginPath();
      ctx.arc(width / 2, cursorY, 46, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#101800';
      ctx.font = '800 44px Manrope, sans-serif';
      ctx.fillText(data.nickname.charAt(0).toUpperCase(), width / 2, cursorY + 16);

      ctx.fillStyle = '#F4F7F2';
      ctx.font = '700 38px Manrope, sans-serif';
      ctx.fillText(data.nickname, width / 2, cursorY + 96);
      cursorY += 165;
    }

    const stats: Array<{ label: string; value: string }> = [];
    if (showSessions) stats.push({ label: 'Sessions', value: String(data.sessionsCount) });
    if (showTrail) stats.push({ label: 'Trail steps', value: String(data.trailSteps) });
    if (showWeeks) stats.push({ label: 'Weeks done', value: String(data.weeksCompleted) });
    if (showStreak) stats.push({ label: 'Best run', value: `${data.longestRun}d` });

    if (stats.length > 0) {
      const boxW = width - pad * 2 - 120;
      const boxX = pad + 60;
      const rowH = format === 'story' ? 140 : 108;

      stats.forEach((stat, idx) => {
        const y = cursorY + idx * (rowH + 18);
        ctx.fillStyle = '#151F16';
        ctx.strokeStyle = 'rgba(255,255,255,0.09)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(boxX, y, boxW, rowH, 24);
        ctx.fill();
        ctx.stroke();

        ctx.textAlign = 'left';
        ctx.fillStyle = '#A4AEA5';
        ctx.font = '600 30px Manrope, sans-serif';
        ctx.fillText(stat.label, boxX + 40, y + rowH / 2 + 10);

        ctx.textAlign = 'right';
        ctx.fillStyle = '#B7FF00';
        ctx.font = '800 44px Manrope, sans-serif';
        ctx.fillText(stat.value, boxX + boxW - 40, y + rowH / 2 + 14);
      });
    }

    // Privacy footer
    ctx.textAlign = 'center';
    ctx.fillStyle = '#A4AEA5';
    ctx.font = '500 24px Manrope, sans-serif';
    ctx.fillText(
      'Effort & consistency only — no body metrics shared.',
      width / 2,
      cardY + cardH - 56,
    );
  }, [open, format, showNickname, showSessions, showTrail, showWeeks, showStreak, data]);

  const exportBlob = (): Promise<Blob | null> =>
    new Promise((resolve) => {
      const canvas = canvasRef.current;
      if (!canvas) {
        resolve(null);
        return;
      }
      canvas.toBlob((blob) => resolve(blob), 'image/png');
    });

  const handleDownload = async () => {
    const blob = await exportBlob();
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `fittoli-${format}.png`;
    link.click();
    URL.revokeObjectURL(url);
    setStatusMsg('PNG downloaded!');
    window.setTimeout(() => setStatusMsg(null), 2500);
  };

  const handleShare = async () => {
    const blob = await exportBlob();
    if (!blob) return;
    const file = new File([blob], `fittoli-${format}.png`, { type: 'image/png' });

    if (
      typeof navigator !== 'undefined' &&
      typeof navigator.share === 'function' &&
      typeof navigator.canShare === 'function' &&
      navigator.canShare({ files: [file] })
    ) {
      try {
        await navigator.share({
          title: 'FitToli Progress',
          text: 'Every rep moves you forward.',
          files: [file],
        });
        setStatusMsg('Shared!');
        return;
      } catch {
        // Fallback to download if cancelled or unsupported
      }
    }

    await handleDownload();
  };

  return (
    <BottomSheet open={open} onClose={onClose} title="Share achievement card">
      <div className="grid grid-cols-2 gap-2">
        {(['square', 'story'] as const).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFormat(f)}
            className={[
              'min-h-[44px] rounded-full border text-xs font-bold capitalize',
              format === f
                ? 'border-accent bg-accent text-accent-ink'
                : 'border-white/[0.12] bg-white/[0.04] text-text-secondary',
            ].join(' ')}
          >
            {f === 'story' ? 'Story (9:16)' : 'Square (1:1)'}
          </button>
        ))}
      </div>

      <div className="flex justify-center overflow-hidden rounded-2xl border border-white/[0.1] bg-[#050706] p-2">
        <canvas
          ref={canvasRef}
          className={[
            'h-auto rounded-xl',
            format === 'story' ? 'max-h-[260px]' : 'max-h-[220px]',
          ].join(' ')}
        />
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs">
        {[
          { label: 'Nickname', checked: showNickname, set: setShowNickname },
          { label: 'Sessions', checked: showSessions, set: setShowSessions },
          { label: 'Trail steps', checked: showTrail, set: setShowTrail },
          { label: 'Weeks done', checked: showWeeks, set: setShowWeeks },
          { label: 'Best run', checked: showStreak, set: setShowStreak },
        ].map((field) => (
          <label
            key={field.label}
            className="flex min-h-[40px] cursor-pointer items-center gap-2 rounded-xl border border-white/[0.09] bg-white/[0.03] px-3 text-text-main"
          >
            <input
              type="checkbox"
              checked={field.checked}
              onChange={(e) => field.set(e.target.checked)}
              className="h-4 w-4 accent-[#B7FF00]"
            />
            {field.label}
          </label>
        ))}
      </div>

      {statusMsg && (
        <p role="status" className="text-center text-xs font-bold text-accent">
          {statusMsg}
        </p>
      )}

      <div className="space-y-2">
        <PrimaryButton onClick={() => void handleShare()}>
          <Share2 className="h-4 w-4" aria-hidden="true" />
          Share card
        </PrimaryButton>
        <SecondaryButton fullWidth onClick={() => void handleDownload()}>
          <Download className="h-4 w-4" aria-hidden="true" />
          Download PNG
        </SecondaryButton>
      </div>
    </BottomSheet>
  );
}
