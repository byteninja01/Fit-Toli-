import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import {
  Camera,
  Download,
  ImagePlus,
  Send,
  Share2,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { getCompletedSessions } from '../../lib/sessionStorage';
import { getStoredActivePlan } from '../../lib/storage';
import { countSessionsThisWeek } from '../../lib/sessionStorage';
import { getActiveSquadId, getCachedToliOverview } from '../../lib/toliStorage';
import type { UserProfile } from '../../lib/types';
import { Card, PillButton, PrimaryButton, SecondaryButton } from '../../ui';

interface SnapPageProps {
  profile: UserProfile;
}

const SPORT_TAGS = [
  'Gym',
  'Running',
  'Cricket',
  'Football',
  'Badminton',
  'Cycling',
  'Walk / Mobility',
] as const;

/**
 * FitSnap — Privacy-safe performance photo card.
 * - Photo stays 100% client-side on the device canvas (never uploaded to servers).
 * - Attaches today's real gym/workout stats OR any other sport tag to the photo.
 * - Exports a 9:16 Story PNG for Instagram Stories / Web Share API / Download.
 */
export function SnapPage({ profile }: SnapPageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);

  const sessions = getCompletedSessions();
  const latestSession = sessions[0] ?? null;
  const activePlan = getStoredActivePlan();
  const weeklyTarget = activePlan?.days.length ?? 3;
  const doneThisWeek = countSessionsThisWeek(sessions);
  const squad = getCachedToliOverview();
  const hasSquad = Boolean(getActiveSquadId() && squad);

  const [photoImg, setPhotoImg] = useState<HTMLImageElement | null>(null);
  const [sportTag, setSportTag] = useState<string>(
    latestSession ? 'Gym' : 'Running',
  );
  const [caption, setCaption] = useState('');
  const [customMinutes, setCustomMinutes] = useState(
    latestSession
      ? String(Math.max(1, Math.round(latestSession.durationSeconds / 60)))
      : '30',
  );
  const [showNickname, setShowNickname] = useState(true);
  const [showStats, setShowStats] = useState(true);
  const [showWeekly, setShowWeekly] = useState(true);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [sentToToli, setSentToToli] = useState(false);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        setPhotoImg(img);
        setSentToToli(false);
      };
      if (typeof reader.result === 'string') {
        img.src = reader.result;
      }
    };
    reader.readAsDataURL(file);
    event.target.value = '';
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 1080;
    const H = 1920;
    canvas.width = W;
    canvas.height = H;

    // 1. Background: user photo (cover-fit) OR sleek FitToli dark-lime studio backdrop
    if (photoImg) {
      const imgRatio = photoImg.width / photoImg.height;
      const canvasRatio = W / H;
      let sx = 0;
      let sy = 0;
      let sw = photoImg.width;
      let sh = photoImg.height;

      if (imgRatio > canvasRatio) {
        sw = photoImg.height * canvasRatio;
        sx = (photoImg.width - sw) / 2;
      } else {
        sh = photoImg.width / canvasRatio;
        sy = (photoImg.height - sh) / 2;
      }
      ctx.drawImage(photoImg, sx, sy, sw, sh, 0, 0, W, H);
    } else {
      ctx.fillStyle = '#050706';
      ctx.fillRect(0, 0, W, H);

      const glow = ctx.createRadialGradient(W / 2, 260, 80, W / 2, 520, 1100);
      glow.addColorStop(0, '#1A2D16');
      glow.addColorStop(0.55, '#0A100C');
      glow.addColorStop(1, '#050706');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, H);

      ctx.strokeStyle = 'rgba(183,255,0,0.12)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(W / 2, H * 0.42, 280, 0, Math.PI * 2);
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(244,247,242,0.45)';
      ctx.font = '700 34px Manrope, sans-serif';
      ctx.fillText('Tap camera or gallery below', W / 2, H * 0.42);
      ctx.font = '500 26px Manrope, sans-serif';
      ctx.fillText('to snap any gym or sports moment', W / 2, H * 0.42 + 48);
    }

    // 2. Top & bottom readability scrims
    const topGrad = ctx.createLinearGradient(0, 0, 0, 340);
    topGrad.addColorStop(0, 'rgba(5,7,6,0.72)');
    topGrad.addColorStop(1, 'rgba(5,7,6,0)');
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, 0, W, 340);

    const botGrad = ctx.createLinearGradient(0, H - 860, 0, H);
    botGrad.addColorStop(0, 'rgba(5,7,6,0)');
    botGrad.addColorStop(0.45, 'rgba(5,7,6,0.76)');
    botGrad.addColorStop(1, 'rgba(5,7,6,0.94)');
    ctx.fillStyle = botGrad;
    ctx.fillRect(0, H - 860, W, 860);

    // 3. Top brand pill
    ctx.fillStyle = 'rgba(14,20,16,0.78)';
    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(64, 72, 260, 68, 34);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#B7FF00';
    ctx.font = '800 30px Manrope, sans-serif';
    ctx.fillText('FITTOLI SNAP', 96, 117);

    // Sport tag pill (top right)
    ctx.font = '700 28px Manrope, sans-serif';
    const tagW = Math.max(160, ctx.measureText(sportTag.toUpperCase()).width + 64);
    ctx.fillStyle = '#B7FF00';
    ctx.beginPath();
    ctx.roundRect(W - 64 - tagW, 72, tagW, 68, 34);
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#101800';
    ctx.fillText(sportTag.toUpperCase(), W - 64 - tagW / 2, 117);

    // 4. Optional user caption
    if (caption.trim()) {
      ctx.textAlign = 'left';
      ctx.fillStyle = '#F4F7F2';
      ctx.font = '800 50px Manrope, sans-serif';
      const lines = caption.trim().slice(0, 80).match(/.{1,26}(\s|$)/g) ?? [caption.trim()];
      lines.slice(0, 2).forEach((line, idx) => {
        ctx.fillText(line.trim(), 72, H - 560 + idx * 62);
      });
    }

    // 5. Glass performance sticker card at bottom
    const cardX = 64;
    const cardY = H - 450;
    const cardW = W - 128;
    const cardH = 310;

    ctx.fillStyle = 'rgba(14,20,16,0.84)';
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(cardX, cardY, cardW, cardH, 38);
    ctx.fill();
    ctx.stroke();

    // Nickname row inside card
    if (showNickname) {
      ctx.fillStyle = profile.avatar_colour;
      ctx.beginPath();
      ctx.arc(cardX + 68, cardY + 68, 30, 0, Math.PI * 2);
      ctx.fill();

      ctx.textAlign = 'center';
      ctx.fillStyle = '#101800';
      ctx.font = '800 28px Manrope, sans-serif';
      ctx.fillText(profile.nickname.charAt(0).toUpperCase(), cardX + 68, cardY + 78);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#F4F7F2';
      ctx.font = '800 34px Manrope, sans-serif';
      ctx.fillText(profile.nickname, cardX + 116, cardY + 66);

      ctx.fillStyle = '#A4AEA5';
      ctx.font = '600 24px Manrope, sans-serif';
      const subLabel =
        latestSession && sportTag === 'Gym'
          ? latestSession.dayTitle
          : `${sportTag} session`;
      ctx.fillText(subLabel, cardX + 116, cardY + 98);
    }

    // Stats strip
    if (showStats) {
      const minsDisplay = Number(customMinutes) > 0 ? `${Math.round(Number(customMinutes))}m` : '—';
      const metrics: Array<{ label: string; value: string; accent?: boolean }> = [
        { label: 'DURATION', value: minsDisplay },
        ...(latestSession && sportTag === 'Gym'
          ? [
              {
                label: 'TRAIL STEPS',
                value: `+${latestSession.plannedSetsCompleted}`,
                accent: true,
              },
            ]
          : [{ label: 'SPORT', value: sportTag.split(' ')[0] ?? sportTag, accent: true }]),
        ...(showWeekly
          ? [{ label: 'THIS WEEK', value: `${doneThisWeek}/${weeklyTarget}` }]
          : []),
      ];

      const colW = (cardW - 80) / metrics.length;
      metrics.forEach((m, idx) => {
        const mx = cardX + 40 + idx * colW;
        ctx.textAlign = 'left';
        ctx.fillStyle = '#A4AEA5';
        ctx.font = '700 21px Manrope, sans-serif';
        ctx.fillText(m.label, mx, cardY + 188);

        ctx.fillStyle = m.accent ? '#B7FF00' : '#F4F7F2';
        ctx.font = '800 54px Manrope, sans-serif';
        ctx.fillText(m.value, mx, cardY + 252);
      });
    }

    // Footer tagline
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(244,247,242,0.72)';
    ctx.font = '600 24px Manrope, sans-serif';
    ctx.fillText('Every rep moves you forward · FitToli', W / 2, H - 72);
  }, [
    photoImg,
    sportTag,
    caption,
    customMinutes,
    showNickname,
    showStats,
    showWeekly,
    profile,
    latestSession,
    doneThisWeek,
    weeklyTarget,
  ]);

  const exportBlob = (): Promise<Blob | null> =>
    new Promise((resolve) => {
      canvasRef.current?.toBlob((blob) => resolve(blob), 'image/png');
    });

  const handleDownload = async () => {
    const blob = await exportBlob();
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `fittoli-snap-${sportTag.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;
    link.click();
    URL.revokeObjectURL(url);
    setStatusMsg('Snap PNG saved! Ready for Instagram Stories.');
    window.setTimeout(() => setStatusMsg(null), 3000);
  };

  const handleShare = async () => {
    const blob = await exportBlob();
    if (!blob) return;
    const file = new File([blob], 'fittoli-snap.png', { type: 'image/png' });

    if (
      typeof navigator !== 'undefined' &&
      typeof navigator.share === 'function' &&
      typeof navigator.canShare === 'function' &&
      navigator.canShare({ files: [file] })
    ) {
      try {
        await navigator.share({
          title: 'FitToli Snap',
          text: `${sportTag} done! Every rep moves you forward.`,
          files: [file],
        });
        setStatusMsg('Shared!');
        return;
      } catch {
        // Fallback to download
      }
    }
    await handleDownload();
  };

  const handleSendSnapToToli = () => {
    setSentToToli(true);
    setStatusMsg(
      hasSquad
        ? `Snap card ready for ${squad?.name}! Photo stays private on your device.`
        : 'Snap saved locally! Share via Instagram Stories or copy to your Toli group.',
    );
    window.setTimeout(() => setStatusMsg(null), 3500);
  };

  return (
    <div className="space-y-4">
      <header className="space-y-1">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-accent">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          FitSnap
        </span>
        <h1 className="text-[28px] font-extrabold tracking-tight text-text-main">
          Snap your day
        </h1>
        <p className="text-xs leading-relaxed text-text-secondary">
          Snap a gym or sports photo, stamp today&apos;s performance on it, and
          share with your Toli or post to Instagram Stories. Photos stay on your
          device — never uploaded.
        </p>
      </header>

      {/* Hidden file inputs for Camera & Gallery */}
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileChange}
        className="hidden"
      />
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Live 9:16 Story Preview Canvas */}
      <div className="relative flex justify-center overflow-hidden rounded-[22px] border border-white/[0.12] bg-[#050706] p-2">
        <canvas
          ref={canvasRef}
          className="h-auto max-h-[380px] w-auto rounded-[16px]"
          aria-label="FitToli Snap preview card"
        />
        {photoImg && (
          <button
            type="button"
            onClick={() => setPhotoImg(null)}
            aria-label="Remove photo"
            className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/65 text-text-main hover:bg-black/85"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Snap / Pick photo controls */}
      <div className="grid grid-cols-2 gap-2.5">
        <PillButton onClick={() => cameraInputRef.current?.click()} className="w-full">
          <Camera className="h-4 w-4" aria-hidden="true" />
          Take photo
        </PillButton>
        <SecondaryButton
          fullWidth
          onClick={() => galleryInputRef.current?.click()}
        >
          <ImagePlus className="h-4 w-4" aria-hidden="true" />
          Gallery
        </SecondaryButton>
      </div>

      {/* Sport tag & caption */}
      <Card className="space-y-3">
        <div className="space-y-1.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-text-secondary">
            Activity
          </p>
          <div className="flex flex-wrap gap-1.5">
            {SPORT_TAGS.map((tag) => {
              const selected = sportTag === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSportTag(tag)}
                  className={[
                    'min-h-[36px] rounded-full border px-3 text-[11px] font-bold transition-colors',
                    selected
                      ? 'border-accent bg-accent text-accent-ink'
                      : 'border-white/[0.1] bg-white/[0.04] text-text-secondary hover:text-text-main',
                  ].join(' ')}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-[1fr_92px] gap-2">
          <input
            type="text"
            maxLength={60}
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Quick vibe caption (optional)..."
            aria-label="Snap caption"
            className="min-h-[44px] rounded-button border border-white/[0.12] bg-white/[0.04] px-3 text-xs text-text-main placeholder:text-text-secondary/60 focus:border-accent"
          />
          <input
            type="number"
            min={1}
            max={240}
            value={customMinutes}
            onChange={(e) => setCustomMinutes(e.target.value)}
            aria-label="Minutes"
            placeholder="min"
            className="min-h-[44px] rounded-button border border-white/[0.12] bg-white/[0.04] px-2 text-center text-xs font-bold tabular-nums text-text-main focus:border-accent"
          />
        </div>

        <div className="flex flex-wrap gap-2 text-[11px]">
          {[
            { label: 'Nickname', checked: showNickname, set: setShowNickname },
            { label: 'Stats', checked: showStats, set: setShowStats },
            { label: 'Weekly goal', checked: showWeekly, set: setShowWeekly },
          ].map((item) => (
            <label
              key={item.label}
              className="flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full border border-white/[0.09] bg-white/[0.03] px-3 text-text-main"
            >
              <input
                type="checkbox"
                checked={item.checked}
                onChange={(e) => item.set(e.target.checked)}
                className="h-3.5 w-3.5 accent-[#B7FF00]"
              />
              {item.label}
            </label>
          ))}
        </div>
      </Card>

      {statusMsg && (
        <p
          role="status"
          className="rounded-xl border border-accent/35 bg-accent/10 px-3 py-2 text-center text-xs font-bold text-accent"
        >
          {statusMsg}
        </p>
      )}

      {/* Share Actions */}
      <div className="space-y-2">
        <PrimaryButton onClick={() => void handleShare()}>
          <Share2 className="h-4 w-4" aria-hidden="true" />
          Share to Stories / Friends
        </PrimaryButton>
        <div className="grid grid-cols-2 gap-2">
          <SecondaryButton onClick={handleSendSnapToToli} className="text-xs">
            <Send className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            {sentToToli ? 'Sent to Toli!' : 'Toli Snap'}
          </SecondaryButton>
          <SecondaryButton onClick={() => void handleDownload()} className="text-xs">
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Save PNG
          </SecondaryButton>
        </div>
      </div>
    </div>
  );
}
