import { useCallback, useEffect, useState } from 'react';
import {
  Bell,
  CalendarHeart,
  Camera,
  Compass,
  Copy,
  HandHeart,
  LogOut,
  RefreshCw,
  UserPlus,
  Users,
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { DEMO_SQUAD } from '../../data/demoSquad';
import { isSupabaseConfigured } from '../../lib/supabase';
import {
  buildInviteLink,
  createToli,
  fetchToliOverview,
  joinToliByCode,
  leaveToli,
  sendCheerForSession,
  subscribeToToliUpdates,
} from '../../lib/toliService';
import {
  canSendNudgeToMemberToday,
  getActiveSquadId,
  getCachedToliOverview,
  getCheeredSessionIds,
  getNudgeOptIn,
  markSessionCheered,
  recordSentNudge,
  setNudgeOptIn,
} from '../../lib/toliStorage';
import type { ToliOverview, UserProfile } from '../../lib/types';
import {
  Card,
  ErrorState,
  PillButton,
  PrimaryButton,
  ProgressBar,
  SampleBadge,
  SecondaryButton,
} from '../../ui';
import { CreateToliSheet, JoinToliSheet, LeaveToliSheet } from './ToliModals';
import { ToliTrailPath } from './ToliTrailPath';

interface ToliPageProps {
  profile: UserProfile;
}

type ViewTab = 'mine' | 'demo';

/**
 * FR-060 to FR-076:
 * Signature FitToli screen with Create/Join/Skip, winding Toli Trail,
 * checkpoints, member footprints, weekly % of own plan, cheers (1/session),
 * opt-in nudges (off by default, max 1/day), clearly labelled Demo Toli,
 * and Supabase Realtime with refetch fallback.
 */
export function ToliPage({ profile }: ToliPageProps) {
  const navigate = useNavigate();
  const { code: routeInviteCode } = useParams<{ code?: string }>();

  const [tab, setTab] = useState<ViewTab>(() =>
    getActiveSquadId() || routeInviteCode ? 'mine' : 'demo',
  );
  const [overview, setOverview] = useState<ToliOverview | null>(() =>
    getCachedToliOverview(),
  );
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const [createOpen, setCreateOpen] = useState(false);
  const [joinOpen, setJoinOpen] = useState(Boolean(routeInviteCode));
  const [leaveOpen, setLeaveOpen] = useState(false);

  const [copiedInvite, setCopiedInvite] = useState(false);
  const [cheeredIds, setCheeredIds] = useState<string[]>(() =>
    getCheeredSessionIds(),
  );
  const [nudgeOptIn, setNudgeOptInState] = useState<boolean>(() =>
    getNudgeOptIn(),
  );
  const [nudgeBanner, setNudgeBanner] = useState<string | null>(null);
  const [nudgedTodayIds, setNudgedTodayIds] = useState<string[]>([]);

  const activeSquadId = getActiveSquadId();

  const refreshOverview = useCallback(async (squadId: string) => {
    setRefreshing(true);
    setError(null);
    try {
      const next = await fetchToliOverview(squadId);
      setOverview(next);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not sync your Toli right now.',
      );
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (!activeSquadId) return;
    void refreshOverview(activeSquadId);
    return subscribeToToliUpdates(activeSquadId, () => {
      void refreshOverview(activeSquadId);
    });
  }, [activeSquadId, refreshOverview]);

  const handleCreate = async (name: string) => {
    const created = await createToli(name);
    setOverview(created);
    setTab('mine');
  };

  const handleJoin = async (code: string) => {
    const joined = await joinToliByCode(code);
    setOverview(joined);
    setTab('mine');
    if (routeInviteCode) {
      navigate('/toli', { replace: true });
    }
  };

  const handleLeave = async () => {
    if (!overview) return;
    await leaveToli(overview.squadId);
    setOverview(null);
    setTab('demo');
  };

  const handleCopyInvite = async () => {
    if (!overview?.inviteCode) return;
    const link = buildInviteLink(overview.inviteCode);
    try {
      await navigator.clipboard.writeText(link);
      setCopiedInvite(true);
      window.setTimeout(() => setCopiedInvite(false), 2500);
    } catch {
      setCopiedInvite(false);
    }
  };

  const handleCheer = async (sessionId: string, nickname: string) => {
    if (cheeredIds.includes(sessionId)) return;
    markSessionCheered(sessionId);
    setCheeredIds((prev) => [...prev, sessionId]);
    setNudgeBanner(`Sent a cheer to ${nickname}!`);
    window.setTimeout(() => setNudgeBanner(null), 2500);
    await sendCheerForSession(sessionId);
  };

  const handleToggleNudgeOptIn = () => {
    const next = !nudgeOptIn;
    setNudgeOptIn(next);
    setNudgeOptInState(next);
  };

  const handleSendNudge = (memberId: string, nickname: string) => {
    if (!canSendNudgeToMemberToday(memberId)) return;
    const message = `Hey ${nickname}, whenever you have 10 minutes today our Toli Trail is ready!`;
    recordSentNudge(memberId, message);
    setNudgedTodayIds((prev) => [...prev, memberId]);
    setNudgeBanner(`Friendly in-app nudge queued for ${nickname}.`);
    window.setTimeout(() => setNudgeBanner(null), 3000);
  };

  const demoTotal = DEMO_SQUAD.members.reduce(
    (sum, member) => sum + member.trailSteps,
    0,
  );

  return (
    <div className="space-y-5">
      {/* Header */}
      <header className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-[28px] font-extrabold tracking-tight text-text-main">
            Toli
          </h1>
          <p className="text-xs text-text-secondary">
            Every planned set moves your circle forward together.
          </p>
        </div>
        <div
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-extrabold text-[#101800]"
          style={{ backgroundColor: profile.avatar_colour }}
          aria-label={`${profile.nickname} avatar`}
        >
          {profile.nickname.charAt(0).toUpperCase()}
        </div>
      </header>

      {/* My Toli / Demo Toli switcher (strictly separates real vs sample data) */}
      <div
        className="grid grid-cols-2 gap-1.5 rounded-full border border-white/[0.1] bg-white/[0.03] p-1"
        role="tablist"
        aria-label="Toli view"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'mine'}
          onClick={() => setTab('mine')}
          className={[
            'min-h-[44px] rounded-full text-xs font-bold transition-colors',
            tab === 'mine'
              ? 'bg-accent text-accent-ink'
              : 'text-text-secondary hover:text-text-main',
          ].join(' ')}
        >
          My Toli
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'demo'}
          onClick={() => setTab('demo')}
          className={[
            'min-h-[44px] rounded-full text-xs font-bold transition-colors',
            tab === 'demo'
              ? 'bg-accent text-accent-ink'
              : 'text-text-secondary hover:text-text-main',
          ].join(' ')}
        >
          Demo Toli (Sample)
        </button>
      </div>

      {nudgeBanner && (
        <div
          role="status"
          className="rounded-xl border border-accent/35 bg-accent/10 px-3.5 py-2.5 text-center text-xs font-bold text-accent"
        >
          {nudgeBanner}
        </div>
      )}

      {/* MY TOLI TAB */}
      {tab === 'mine' && (
        <div className="space-y-4">
          {error && (
            <ErrorState
              title="Trail sync paused"
              description={error}
              onRetry={
                activeSquadId ? () => void refreshOverview(activeSquadId) : undefined
              }
            />
          )}

          {!overview ? (
            <Card className="space-y-4 py-6 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-white/[0.1] bg-white/[0.04] text-accent">
                <Users className="h-6 w-6" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <h2 className="text-lg font-extrabold text-text-main">
                  Walk the Trail with friends
                </h2>
                <p className="text-sm leading-relaxed text-text-secondary">
                  Create a private Toli of 2–5 friends, join with an invite code,
                  or keep training solo and skip for now.
                </p>
              </div>
              <div className="space-y-2.5">
                <PrimaryButton onClick={() => setCreateOpen(true)}>
                  Create a Toli
                </PrimaryButton>
                <div className="flex gap-2">
                  <SecondaryButton
                    className="flex-1"
                    onClick={() => setJoinOpen(true)}
                  >
                    <UserPlus className="h-4 w-4" aria-hidden="true" />
                    Join with code
                  </SecondaryButton>
                  <SecondaryButton
                    className="flex-1"
                    onClick={() => navigate('/today')}
                  >
                    Skip for now
                  </SecondaryButton>
                </div>
              </div>
            </Card>
          ) : (
            <>
              {/* Trail Card */}
              <Card className="space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-xl font-extrabold text-text-main">
                        {overview.name}
                      </h2>
                      <SampleBadge
                        label={
                          overview.source === 'supabase'
                            ? 'Live sync'
                            : 'Local device'
                        }
                      />
                    </div>
                    <p className="mt-0.5 text-xs text-text-secondary">
                      {overview.members.length} of 5 active members
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void refreshOverview(overview.squadId)}
                    aria-label="Refresh Toli Trail"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/[0.1] bg-white/[0.04] text-text-secondary hover:text-text-main"
                  >
                    <RefreshCw
                      className={[
                        'h-4 w-4',
                        refreshing ? 'animate-spin text-accent' : '',
                      ].join(' ')}
                      aria-hidden="true"
                    />
                  </button>
                </div>

                <ToliTrailPath
                  totalSteps={overview.totalSteps}
                  pastMemberSteps={overview.pastMemberSteps}
                  footprints={overview.members.map((m) => ({
                    id: m.id,
                    nickname: m.nickname,
                    avatarColour: m.avatarColour,
                    steps: m.trailSteps,
                  }))}
                />

                {overview.inviteCode && (
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-white/[0.09] bg-white/[0.03] px-3 py-2">
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-text-secondary">
                        Invite code
                      </p>
                      <p className="truncate font-mono text-sm font-bold tracking-wider text-text-main">
                        {overview.inviteCode}
                      </p>
                    </div>
                    <PillButton onClick={handleCopyInvite}>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      {copiedInvite ? 'Copied!' : 'Copy link'}
                    </PillButton>
                  </div>
                )}
              </Card>

              {/* Members & Weekly % of own plan (FR-063, FR-075) */}
              <Card className="space-y-3">
                <h3 className="text-sm font-bold text-text-main">
                  Footprints &amp; weekly plan %
                </h3>
                <ul className="divide-y divide-white/[0.08]">
                  {overview.members.map((member) => {
                    const isSelf = member.nickname === profile.nickname;
                    const alreadyCheered = member.latestSessionId
                      ? cheeredIds.includes(member.latestSessionId)
                      : false;
                    const canNudge =
                      !isSelf &&
                      nudgeOptIn &&
                      !nudgedTodayIds.includes(member.id) &&
                      canSendNudgeToMemberToday(member.id);

                    return (
                      <li key={member.id} className="space-y-2 py-3 first:pt-1 last:pb-0">
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex min-w-0 items-center gap-3">
                            <div
                              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-extrabold text-[#101800]"
                              style={{ backgroundColor: member.avatarColour }}
                              aria-hidden="true"
                            >
                              {member.nickname.charAt(0).toUpperCase()}
                            </div>
                            <div className="min-w-0">
                              <p className="truncate text-sm font-bold text-text-main">
                                {member.nickname}
                                {isSelf ? ' (you)' : ''}
                              </p>
                              <p className="text-[11px] text-text-secondary">
                                {member.lastSessionDate
                                  ? `Last active: ${member.lastSessionDate}`
                                  : 'Ready for first step'}
                              </p>
                            </div>
                          </div>
                          <span className="shrink-0 text-sm font-extrabold tabular-nums text-accent">
                            {member.trailSteps} steps
                          </span>
                        </div>

                        <ProgressBar
                          value={member.weeklyPlanPercent}
                          max={100}
                          label="Own weekly plan"
                          showValue={false}
                        />
                        <div className="flex items-center justify-between gap-2 text-[11px] text-text-secondary">
                          <span className="tabular-nums">
                            {member.weeklyPlanPercent}% of own plan this week
                          </span>
                          <div className="flex gap-2">
                            {!isSelf && member.latestSessionId && (
                              <button
                                type="button"
                                disabled={alreadyCheered}
                                onClick={() =>
                                  void handleCheer(
                                    member.latestSessionId!,
                                    member.nickname,
                                  )
                                }
                                className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-white/[0.12] bg-white/[0.04] px-3 text-[11px] font-bold text-text-main hover:border-accent/50 disabled:opacity-50"
                              >
                                <HandHeart className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                                {alreadyCheered ? 'Cheered' : 'Cheer'}
                              </button>
                            )}
                            {canNudge && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleSendNudge(member.id, member.nickname)
                                }
                                className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-white/[0.12] bg-white/[0.04] px-3 text-[11px] font-bold text-text-main hover:border-accent/50"
                              >
                                <Bell className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                                Gentle nudge
                              </button>
                            )}
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </Card>

              {/* Opt-in nudge setting (FR-076: OFF by default, max 1/day, in-app only) */}
              <Card className="flex items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <p className="text-xs font-bold text-text-main">
                    Gentle in-app nudges
                  </p>
                  <p className="text-[11px] leading-snug text-text-secondary">
                    Off by default. Lets members send at most 1 friendly nudge per
                    day.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={nudgeOptIn}
                  onClick={handleToggleNudgeOptIn}
                  className={[
                    'min-h-[44px] shrink-0 rounded-full border px-4 text-xs font-bold transition-colors',
                    nudgeOptIn
                      ? 'border-accent bg-accent text-accent-ink'
                      : 'border-white/[0.14] bg-white/[0.04] text-text-secondary',
                  ].join(' ')}
                >
                  {nudgeOptIn ? 'On' : 'Off'}
                </button>
              </Card>

              {!isSupabaseConfigured && (
                <p className="text-center text-[11px] text-text-secondary">
                  Connect Supabase keys in <code>.env.local</code> to sync steps
                  between two separate browsers via Realtime.
                </p>
              )}

              <SecondaryButton fullWidth onClick={() => setLeaveOpen(true)}>
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Leave Toli
              </SecondaryButton>
            </>
          )}
        </div>
      )}

      {/* DEMO TOLI TAB (FR-006, FR-066, R-07) */}
      {tab === 'demo' && (
        <div className="space-y-4">
          <Card className="space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-medium text-text-secondary">
                  Preview experience
                </p>
                <h2 className="text-xl font-extrabold text-text-main">
                  {DEMO_SQUAD.name}
                </h2>
              </div>
              <SampleBadge label="Sample data" />
            </div>

            <ToliTrailPath
              totalSteps={demoTotal}
              isDemo
              footprints={DEMO_SQUAD.members.map((m) => ({
                id: m.id,
                nickname: m.nickname,
                avatarColour: m.avatarColour,
                steps: m.trailSteps,
              }))}
            />

            <ul className="divide-y divide-white/[0.08]">
              {DEMO_SQUAD.members.map((member) => {
                const alreadyCheered = cheeredIds.includes(member.id);
                return (
                  <li
                    key={member.id}
                    className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-0"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-extrabold text-[#101800]"
                        style={{ backgroundColor: member.avatarColour }}
                        aria-hidden="true"
                      >
                        {member.nickname.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-text-main">
                          {member.nickname}
                        </p>
                        <p className="text-[11px] text-text-secondary">
                          Last session: {member.lastSessionLabel} · Sample
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="text-xs font-extrabold tabular-nums text-accent">
                        {member.trailSteps}
                      </span>
                      <button
                        type="button"
                        disabled={alreadyCheered}
                        onClick={() =>
                          void handleCheer(member.id, member.nickname)
                        }
                        className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-white/[0.12] bg-white/[0.04] px-3 text-[11px] font-bold text-text-main hover:border-accent/50 disabled:opacity-50"
                      >
                        <HandHeart className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                        {alreadyCheered ? 'Cheered' : 'Cheer'}
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>

            <p className="text-[11px] leading-relaxed text-text-secondary">
              Clearly labelled sample members for solo evaluation. Demo records
              are never mixed with real user data.
            </p>
          </Card>

          {!overview && (
            <PrimaryButton onClick={() => setCreateOpen(true)}>
              Create your real Toli
            </PrimaryButton>
          )}
        </div>
      )}

      {/* Opt-in Roadmap Discover preview & FitSnap */}
      <div className="grid grid-cols-2 gap-2">
        <SecondaryButton
          onClick={() => navigate('/snap')}
          className="text-xs"
        >
          <Camera className="h-4 w-4 text-accent" aria-hidden="true" />
          Send FitSnap
        </SecondaryButton>
        <SecondaryButton
          onClick={() => navigate('/discover')}
          className="text-xs"
        >
          <Compass className="h-4 w-4 text-accent" aria-hidden="true" />
          Discover
        </SecondaryButton>
      </div>
      <SecondaryButton fullWidth onClick={() => navigate('/events')} className="text-xs">
        <CalendarHeart className="h-4 w-4 text-accent" aria-hidden="true" />
        Community runs &amp; events (Sample)
      </SecondaryButton>

      {/* Modals */}
      <CreateToliSheet
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreate={handleCreate}
      />
      <JoinToliSheet
        key={routeInviteCode ?? 'manual'}
        open={joinOpen}
        onClose={() => setJoinOpen(false)}
        initialCode={routeInviteCode}
        onJoin={handleJoin}
      />
      <LeaveToliSheet
        open={leaveOpen}
        onClose={() => setLeaveOpen(false)}
        toliName={overview?.name ?? 'Toli'}
        onConfirm={handleLeave}
      />
    </div>
  );
}
