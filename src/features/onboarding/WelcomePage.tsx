import { useEffect, useState, type FormEvent } from 'react';
import { Check, ShieldAlert, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { enterDemoMode } from '../../lib/demoMode';
import {
  AVATAR_COLOURS,
  AVATAR_LOGOS,
  saveOnboardingProfile,
  validateNickname,
} from '../../lib/identity';
import { ensureAnonymousSession, isSupabaseConfigured } from '../../lib/supabase';
import type { AvatarLogoId, UserProfile } from '../../lib/types';
import {
  AvatarBadge,
  Card,
  PrimaryButton,
  SampleBadge,
  SecondaryButton,
} from '../../ui';
import { renderAvatarLogoIcon } from '../../ui/AvatarBadge';

interface WelcomePageProps {
  onComplete: (profile: UserProfile) => void;
}

/**
 * FR-001 to FR-004: Anonymous welcome & quick setup.
 * No email/password form, no DOB, no body metrics.
 */
export function WelcomePage({ onComplete }: WelcomePageProps) {
  const navigate = useNavigate();
  const [nickname, setNickname] = useState('');
  const [avatarColour, setAvatarColour] = useState<string>(AVATAR_COLOURS[0].hex);
  const [avatarLogo, setAvatarLogo] = useState<AvatarLogoId | undefined>(undefined);
  const [adultConfirmed, setAdultConfirmed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // FR-001: Silently start/restore anonymous auth session on first visit.
  useEffect(() => {
    void ensureAnonymousSession();
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nicknameError = validateNickname(nickname);
    if (nicknameError) {
      setError(nicknameError);
      return;
    }
    if (!adultConfirmed) {
      setError('Please confirm you are 18 or older before continuing.');
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      const profile = await saveOnboardingProfile({
        nickname,
        avatarColour,
        avatarLogo,
        adultConfirmed,
      });
      onComplete(profile);
      navigate('/onboarding', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save your profile.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 py-2">
      <header className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-accent">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            FitToli
          </span>
          <SampleBadge
            label={isSupabaseConfigured ? 'Anonymous session' : 'Local-only mode'}
          />
        </div>
        <h1 className="text-[30px] font-extrabold leading-tight tracking-tight text-text-main">
          Every rep moves you forward.
        </h1>
        <p className="text-sm leading-relaxed text-text-secondary">
          No email or password needed. Pick a nickname and avatar colour to begin
          at your own pace.
        </p>
      </header>

      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        {/* Nickname & Avatar colour preview */}
        <Card className="space-y-5">
          <div className="flex items-center gap-3.5">
            <AvatarBadge
              nickname={nickname || 'FitToli'}
              colour={avatarColour}
              logo={avatarLogo}
              size="lg"
            />
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-text-main">
                {nickname.trim() || 'Your nickname'}
              </p>
              <p className="text-xs text-text-secondary">
                Shown to friends in your Toli — no real name needed.
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="fittoli-nickname"
              className="block text-xs font-bold uppercase tracking-wider text-text-secondary"
            >
              Nickname
            </label>
            <input
              id="fittoli-nickname"
              type="text"
              value={nickname}
              onChange={(event) => {
                setNickname(event.target.value);
                if (error) setError(null);
              }}
              maxLength={30}
              placeholder="e.g. TrailRunner"
              autoComplete="nickname"
              className="min-h-[48px] w-full rounded-button border border-white/[0.12] bg-white/[0.04] px-4 text-sm font-medium text-text-main placeholder:text-text-secondary/60 focus:border-accent"
            />
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-bold uppercase tracking-wider text-text-secondary">
              Avatar colour
            </span>
            <div
              className="grid grid-cols-6 gap-2"
              role="radiogroup"
              aria-label="Avatar colour"
            >
              {AVATAR_COLOURS.map((colour) => {
                const selected = avatarColour === colour.hex;
                return (
                  <button
                    key={colour.hex}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    aria-label={colour.name}
                    onClick={() => setAvatarColour(colour.hex)}
                    className={[
                      'flex h-11 w-full items-center justify-center rounded-full border-2 transition-transform active:scale-95',
                      selected
                        ? 'scale-105 border-text-main'
                        : 'border-transparent opacity-85 hover:opacity-100',
                    ].join(' ')}
                    style={{ backgroundColor: colour.hex }}
                  >
                    {selected && (
                      <Check
                        className="h-5 w-5 text-[#101800]"
                        strokeWidth={3}
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="block text-xs font-bold uppercase tracking-wider text-text-secondary">
                Identity logo (optional)
              </span>
              {avatarLogo && (
                <button
                  type="button"
                  onClick={() => setAvatarLogo(undefined)}
                  className="text-[11px] font-semibold text-accent hover:underline"
                >
                  Use initial
                </button>
              )}
            </div>
            <div
              className="grid grid-cols-4 gap-2"
              role="radiogroup"
              aria-label="Avatar logo"
            >
              {AVATAR_LOGOS.map((item) => {
                const selected = avatarLogo === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    aria-label={item.label}
                    onClick={() => setAvatarLogo(item.id)}
                    className={[
                      'flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-xl border text-[10px] font-bold transition-colors active:scale-95',
                      selected
                        ? 'border-accent bg-accent/15 text-accent'
                        : 'border-white/[0.1] bg-white/[0.03] text-text-secondary hover:bg-white/[0.07] hover:text-text-main',
                    ].join(' ')}
                  >
                    {renderAvatarLogoIcon(item.id, 'h-4 w-4')}
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </Card>

        {/* FR-004: Safety notice */}
        <Card className="flex gap-3 border-white/[0.12]">
          <ShieldAlert
            className="mt-0.5 h-5 w-5 shrink-0 text-accent"
            aria-hidden="true"
          />
          <div className="space-y-1 text-xs leading-relaxed text-text-secondary">
            <p className="font-bold text-text-main">Safety notice</p>
            <p>
              FitToli provides general fitness information only and is not medical
              advice. Stop if something hurts and ask a qualified professional.
            </p>
          </div>
        </Card>

        {/* FR-003: 18+ confirmation without storing date of birth */}
        <label className="flex min-h-[48px] cursor-pointer items-start gap-3 rounded-card border border-white/[0.09] bg-white/[0.03] px-4 py-3">
          <input
            type="checkbox"
            checked={adultConfirmed}
            onChange={(event) => {
              setAdultConfirmed(event.target.checked);
              if (error) setError(null);
            }}
            className="mt-0.5 h-5 w-5 shrink-0 rounded accent-[#B7FF00]"
          />
          <span className="text-sm leading-snug text-text-main">
            I confirm I am 18 years or older.
            <span className="block text-xs text-text-secondary">
              No date of birth is collected or stored.
            </span>
          </span>
        </label>

        {error && (
          <p
            role="alert"
            className="rounded-xl border border-amber-300/30 bg-amber-400/10 px-3.5 py-2.5 text-xs font-semibold text-amber-100"
          >
            {error}
          </p>
        )}

        <PrimaryButton type="submit" disabled={submitting}>
          {submitting ? 'Setting up...' : 'Continue to FitToli'}
        </PrimaryButton>

        <SecondaryButton
          fullWidth
          onClick={() => {
            const demoProfile = enterDemoMode();
            onComplete(demoProfile);
            navigate('/toli', { replace: true });
          }}
        >
          Try the demo (sample data)
        </SecondaryButton>

        <p className="text-center text-[11px] leading-relaxed text-text-secondary">
          Anonymous sessions stay on this browser. Clearing browser storage or
          switching devices may start a new identity.
        </p>
      </form>
    </div>
  );
}
