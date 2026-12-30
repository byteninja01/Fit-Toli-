import { useState } from 'react';
import {
  ArrowLeft,
  Award,
  Calendar,
  CheckCircle2,
  Coffee,
  MapPin,
  Users,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { SAMPLE_COMMUNITY_EVENTS } from '../../data/communityEvents';
import {
  checkInEventAndIssueCertificate,
  getEventRegistrations,
  getEventStats,
  leaveEventRegistration,
  upsertEventRegistration,
} from '../../lib/activityStorage';
import { getSportEmoji, getSportLabel } from '../../lib/identity';
import type {
  CommunityEvent,
  EventRegistration,
  SportInterestId,
  UserProfile,
} from '../../lib/types';
import {
  Card,
  FunFactCard,
  PillButton,
  ProgressBar,
  SampleBadge,
  SecondaryButton,
} from '../../ui';
import { CertificateSheet } from './CertificateSheet';

interface EventsPageProps {
  profile: UserProfile;
}

const FILTER_OPTIONS: Array<{ id: 'all' | SportInterestId; label: string }> = [
  { id: 'all', label: 'All events' },
  { id: 'running', label: 'Running' },
  { id: 'badminton', label: 'Badminton' },
  { id: 'cricket', label: 'Cricket' },
  { id: 'walking', label: 'Walking' },
];

/**
 * Community Events preview (Sample data):
 * Sunday coffee runs, morning runs, badminton & cricket meetups,
 * sponsor-perk previews, and in-app Organiser & Participant certificates.
 */
export function EventsPage({ profile }: EventsPageProps) {
  const navigate = useNavigate();
  const [filter, setFilter] = useState<'all' | SportInterestId>('all');
  const [registrations, setRegistrations] = useState<EventRegistration[]>(() =>
    getEventRegistrations(),
  );
  const [activeCert, setActiveCert] = useState<{
    event: CommunityEvent;
    registration: EventRegistration;
  } | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const stats = getEventStats(registrations);

  const flash = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(null), 2800);
  };

  const handleJoin = (event: CommunityEvent, role: 'participant' | 'organiser') => {
    const next = upsertEventRegistration(event.id, role);
    setRegistrations(next);
    flash(
      role === 'organiser'
        ? `Signed up to help organise "${event.title}" (sample preview).`
        : `Joined "${event.title}" (sample preview).`,
    );
  };

  const handleCheckIn = (event: CommunityEvent) => {
    const next = checkInEventAndIssueCertificate(event.id);
    setRegistrations(next);
    const reg = next.find((r) => r.eventId === event.id);
    if (reg) {
      setActiveCert({ event, registration: reg });
    }
    flash('Certificate unlocked & added to your Me profile!');
  };

  const handleLeave = (eventId: string) => {
    setRegistrations(leaveEventRegistration(eventId));
    flash('Removed from sample event.');
  };

  const visibleEvents =
    filter === 'all'
      ? SAMPLE_COMMUNITY_EVENTS
      : SAMPLE_COMMUNITY_EVENTS.filter((ev) => ev.category === filter);

  return (
    <div className="space-y-5">
      <header className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-white/[0.1] bg-white/[0.04] px-3.5 text-xs font-semibold text-text-main hover:bg-white/[0.08]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back
          </button>
          <SampleBadge label="Sample data · Preview" />
        </div>
        <h1 className="text-[28px] font-extrabold tracking-tight text-text-main">
          Community Events
        </h1>
        <p className="text-xs leading-relaxed text-text-secondary">
          Sunday runs, morning clubs, badminton &amp; cricket socials with
          sample coffee perks and downloadable digital certificates.
        </p>
      </header>

      {/* Your Event Profile Stats */}
      <div className="grid grid-cols-3 gap-2.5">
        <Card className="p-3 text-center">
          <p className="text-2xl font-extrabold tabular-nums text-accent">
            {stats.joined}
          </p>
          <p className="text-[11px] font-semibold text-text-secondary">
            Events joined
          </p>
        </Card>
        <Card className="p-3 text-center">
          <p className="text-2xl font-extrabold tabular-nums text-text-main">
            {stats.organised}
          </p>
          <p className="text-[11px] font-semibold text-text-secondary">
            Organised
          </p>
        </Card>
        <Card className="p-3 text-center">
          <p className="text-2xl font-extrabold tabular-nums text-text-main">
            {stats.certificates}
          </p>
          <p className="text-[11px] font-semibold text-text-secondary">
            Certificates
          </p>
        </Card>
      </div>

      {notice && (
        <div
          role="status"
          className="rounded-xl border border-accent/35 bg-accent/10 px-3.5 py-2.5 text-center text-xs font-bold text-accent"
        >
          {notice}
        </div>
      )}

      {/* Category Filter Chips */}
      <div
        className="flex gap-2 overflow-x-auto pb-1"
        role="group"
        aria-label="Filter community events"
      >
        {FILTER_OPTIONS.map((opt) => {
          const active = filter === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => setFilter(opt.id)}
              className={[
                'min-h-[40px] shrink-0 rounded-full border px-3.5 text-xs font-bold transition-colors',
                active
                  ? 'border-accent bg-accent text-accent-ink'
                  : 'border-white/[0.12] bg-white/[0.04] text-text-main hover:bg-white/[0.08]',
              ].join(' ')}
            >
              {opt.id === 'all' ? opt.label : `${getSportEmoji(opt.id)} ${opt.label}`}
            </button>
          );
        })}
      </div>

      {/* Events List */}
      <div className="space-y-3.5">
        {visibleEvents.map((event) => {
          const reg = registrations.find((r) => r.eventId === event.id);
          const hasCert = Boolean(reg?.certificateIssuedAt);

          return (
            <Card key={event.id} className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-0.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-accent">
                    {getSportEmoji(event.category)} {getSportLabel(event.category)}
                    {event.distanceOrFormat ? ` · ${event.distanceOrFormat}` : ''}
                  </p>
                  <h2 className="text-base font-extrabold text-text-main">
                    {event.title}
                  </h2>
                </div>
                <SampleBadge label="Sample" />
              </div>

              <p className="text-xs leading-relaxed text-text-secondary">
                {event.description}
              </p>

              <div className="space-y-1.5 text-[11px] text-text-secondary">
                <p className="flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                  <span>{event.scheduleLabel}</span>
                </p>
                <p className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                  <span>{event.broadArea}</span>
                </p>
                {event.perkLabel && (
                  <p className="flex items-center gap-1.5 text-accent">
                    <Coffee className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{event.perkLabel}</span>
                  </p>
                )}
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px] text-text-secondary">
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3 w-3" aria-hidden="true" />
                    Spots filled
                  </span>
                  <span className="font-bold tabular-nums text-text-main">
                    {event.spotsTaken + (reg ? 1 : 0)}/{event.spotsMax}
                  </span>
                </div>
                <ProgressBar
                  value={event.spotsTaken + (reg ? 1 : 0)}
                  max={event.spotsMax}
                  label={`${event.title} spots filled`}
                  showValue={false}
                />
              </div>

              {!reg ? (
                <div className="grid grid-cols-2 gap-2">
                  <PillButton
                    onClick={() => handleJoin(event, 'participant')}
                    className="w-full"
                  >
                    Join run / event
                  </PillButton>
                  <SecondaryButton
                    onClick={() => handleJoin(event, 'organiser')}
                    className="text-xs"
                  >
                    Co-organise
                  </SecondaryButton>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center justify-between rounded-xl border border-accent/30 bg-accent/10 px-3 py-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-bold text-accent">
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      {reg.role === 'organiser' ? 'Organiser' : 'Registered'}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleLeave(event.id)}
                      className="text-[11px] font-semibold text-text-secondary hover:text-text-main"
                    >
                      Cancel
                    </button>
                  </div>

                  {hasCert ? (
                    <PillButton
                      className="w-full"
                      onClick={() =>
                        setActiveCert({ event, registration: reg })
                      }
                    >
                      <Award className="h-4 w-4" aria-hidden="true" />
                      View certificate
                    </PillButton>
                  ) : (
                    <PillButton
                      className="w-full"
                      onClick={() => handleCheckIn(event)}
                    >
                      <Award className="h-4 w-4" aria-hidden="true" />
                      Check in &amp; claim certificate
                    </PillButton>
                  )}
                </div>
              )}
            </Card>
          );
        })}
      </div>

      {/* Fun fact between exploring events */}
      <FunFactCard seed={19} />

      <CertificateSheet
        open={Boolean(activeCert)}
        onClose={() => setActiveCert(null)}
        event={activeCert?.event ?? null}
        registration={activeCert?.registration ?? null}
        profile={profile}
      />
    </div>
  );
}
