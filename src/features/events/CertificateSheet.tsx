import { useRef } from 'react';
import { Award, Download, Sparkles } from 'lucide-react';
import type { CommunityEvent, EventRegistration, UserProfile } from '../../lib/types';
import {
  BottomSheet,
  PrimaryButton,
  SampleBadge,
  SecondaryButton,
} from '../../ui';

interface CertificateSheetProps {
  open: boolean;
  onClose: () => void;
  event: CommunityEvent | null;
  registration: EventRegistration | null;
  profile: UserProfile;
}

/**
 * Generates and downloads a crisp PNG certificate using FitToli's dark-lime theme.
 * Clearly marks sample preview certificates so they are never confused with official credentials.
 */
function downloadCertificatePng(params: {
  event: CommunityEvent;
  registration: EventRegistration;
  nickname: string;
}) {
  const { event, registration, nickname } = params;
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 680;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Background
  ctx.fillStyle = '#050706';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle top glow
  const glow = ctx.createRadialGradient(540, 0, 20, 540, 0, 620);
  glow.addColorStop(0, 'rgba(183,255,0,0.22)');
  glow.addColorStop(1, 'rgba(5,7,6,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Outer card frame
  ctx.strokeStyle = 'rgba(183,255,0,0.45)';
  ctx.lineWidth = 4;
  ctx.strokeRect(48, 48, 984, 584);

  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 2;
  ctx.strokeRect(68, 68, 944, 544);

  // Brand
  ctx.fillStyle = '#B7FF00';
  ctx.font = 'bold 26px Manrope, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('FITTOLI COMMUNITY · SAMPLE PREVIEW', 540, 140);

  // Heading
  ctx.fillStyle = '#F4F7F2';
  ctx.font = 'bold 54px Manrope, system-ui, sans-serif';
  ctx.fillText(
    registration.role === 'organiser'
      ? 'Organiser Certificate'
      : 'Participant Certificate',
    540,
    220,
  );

  // Subtext
  ctx.fillStyle = '#A4AEA5';
  ctx.font = '500 24px Manrope, system-ui, sans-serif';
  ctx.fillText('Awarded to', 540, 285);

  // Nickname
  ctx.fillStyle = '#B7FF00';
  ctx.font = 'bold 64px Manrope, system-ui, sans-serif';
  ctx.fillText(nickname, 540, 360);

  // Event Title
  ctx.fillStyle = '#F4F7F2';
  ctx.font = 'bold 34px Manrope, system-ui, sans-serif';
  ctx.fillText(event.certificateTitle, 540, 435);

  // Event details
  ctx.fillStyle = '#A4AEA5';
  ctx.font = '500 22px Manrope, system-ui, sans-serif';
  const dateLabel = registration.certificateIssuedAt
    ? new Date(registration.certificateIssuedAt).toLocaleDateString()
    : new Date().toLocaleDateString();
  ctx.fillText(`${event.title} · ${dateLabel}`, 540, 480);

  if (event.sponsorPreview) {
    ctx.fillStyle = '#A4AEA5';
    ctx.font = '500 18px Manrope, system-ui, sans-serif';
    ctx.fillText(`Community partner: ${event.sponsorPreview}`, 540, 520);
  }

  // Footer
  ctx.fillStyle = '#B7FF00';
  ctx.font = 'italic 600 22px Manrope, system-ui, sans-serif';
  ctx.fillText('Every rep moves you forward.', 540, 575);

  const link = document.createElement('a');
  link.download = `fittoli-certificate-${event.id}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

export function CertificateSheet({
  open,
  onClose,
  event,
  registration,
  profile,
}: CertificateSheetProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  if (!event || !registration) return null;

  const isOrganiser = registration.role === 'organiser';
  const dateLabel = registration.certificateIssuedAt
    ? new Date(registration.certificateIssuedAt).toLocaleDateString()
    : new Date().toLocaleDateString();

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={isOrganiser ? 'Organiser certificate' : 'Participant certificate'}
    >
      <div
        ref={cardRef}
        className="space-y-4 rounded-2xl border border-accent/40 bg-gradient-to-br from-[#132014] via-[#0C130D] to-[#050706] p-5 text-center shadow-[0_0_40px_rgba(183,255,0,0.12)]"
      >
        <div className="flex items-center justify-center gap-2">
          <SampleBadge label="Sample preview" />
        </div>

        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-accent/15 text-accent">
          <Award className="h-6 w-6" aria-hidden="true" />
        </div>

        <div className="space-y-1">
          <p className="text-[11px] font-bold uppercase tracking-widest text-accent">
            {isOrganiser ? 'Community Organiser' : 'Verified Finisher'}
          </p>
          <p className="text-2xl font-extrabold tracking-tight text-text-main">
            {profile.nickname}
          </p>
          <p className="text-xs text-text-secondary">earned</p>
          <p className="text-base font-extrabold text-accent">
            {event.certificateTitle}
          </p>
        </div>

        <div className="space-y-1 border-t border-white/[0.1] pt-3 text-[11px] text-text-secondary">
          <p className="font-semibold text-text-main">{event.title}</p>
          <p>{dateLabel}</p>
          {event.sponsorPreview && <p>Partner: {event.sponsorPreview}</p>}
          {event.perkLabel && (
            <p className="inline-flex items-center gap-1 pt-1 text-accent">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              {event.perkLabel}
            </p>
          )}
        </div>

        <p className="text-[11px] italic text-text-secondary">
          Every rep moves you forward.
        </p>
      </div>

      <div className="space-y-2.5">
        <PrimaryButton
          onClick={() =>
            downloadCertificatePng({
              event,
              registration,
              nickname: profile.nickname,
            })
          }
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          Download PNG certificate
        </PrimaryButton>
        <SecondaryButton fullWidth onClick={onClose}>
          Close
        </SecondaryButton>
      </div>
    </BottomSheet>
  );
}
