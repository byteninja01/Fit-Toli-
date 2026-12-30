import { useState } from 'react';
import {
  ArrowLeft,
  Ban,
  Bookmark,
  Compass,
  Flag,
  LogOut,
  ShieldCheck,
  Sparkles,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  SAMPLE_LOCAL_GROUPS,
  SAMPLE_TRENDSETTERS,
  type AdultAgeBand,
  type SampleTrendsetter,
} from '../../data/discoverSamples';
import {
  blockEntity,
  filterSampleGroups,
  isVisibleAfterBlock,
  loadDiscoverState,
  saveDiscoverState,
  unblockEntity,
  type DiscoverFilters,
  type DiscoverState,
} from '../../lib/discover';
import { EXERCISES } from '../../lib/exercises';
import { generateRulesPlan } from '../../lib/rules';
import {
  getStoredActivePlan,
  getStoredPreferences,
  setStoredDraftPlan,
} from '../../lib/storage';
import type { ExperienceOption, GoalOption } from '../../lib/types';
import {
  BottomSheet,
  Card,
  EmptyState,
  PillButton,
  PrimaryButton,
  SampleBadge,
  SecondaryButton,
} from '../../ui';

const REPORT_REASONS = ['Spam or promotion', 'Unsafe fitness advice', 'Inappropriate name'] as const;

/**
 * FR-120 to FR-125 (P2 Roadmap Preview — SAMPLE DATA ONLY):
 * - Off by default until explicit user opt-in.
 * - Zero body type, zero GPS, zero exact location, zero chat, zero real user data.
 * - Block hides both ways; Report & Leave work before discovery actions.
 * - Trendsetter routines adapt through the deterministic rules engine as a draft.
 */
export function DiscoverPage() {
  const navigate = useNavigate();
  const [state, setState] = useState<DiscoverState>(() => loadDiscoverState());
  const [tab, setTab] = useState<'groups' | 'trendsetters'>('groups');
  const [filters, setFilters] = useState<DiscoverFilters>({
    goal: 'all',
    level: 'all',
    workoutTime: 'all',
    areaQuery: '',
    ageBand: 'all',
  });
  const [reportTarget, setReportTarget] = useState<{ id: string; name: string } | null>(null);
  const [blockedSheetOpen, setBlockedSheetOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const updateState = (next: DiscoverState) => {
    setState(next);
    saveDiscoverState(next);
  };

  const flashNotice = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(null), 3000);
  };

  const handleToggleOptIn = () => {
    updateState({ ...state, optIn: !state.optIn });
  };

  const handleRequestJoin = (groupId: string) => {
    if (!isVisibleAfterBlock(groupId, state.blockedIds)) return;
    if (state.requestedGroupIds.includes(groupId)) return;
    updateState({
      ...state,
      requestedGroupIds: [...state.requestedGroupIds, groupId],
    });
    flashNotice('Sample join request sent (preview only).');
  };

  const handleAcceptRequest = (groupId: string) => {
    if (!isVisibleAfterBlock(groupId, state.blockedIds)) return;
    updateState({
      ...state,
      requestedGroupIds: state.requestedGroupIds.filter((id) => id !== groupId),
      joinedGroupIds: state.joinedGroupIds.includes(groupId)
        ? state.joinedGroupIds
        : [...state.joinedGroupIds, groupId],
    });
    flashNotice('Sample request accepted!');
  };

  const handleLeaveGroup = (groupId: string) => {
    updateState({
      ...state,
      joinedGroupIds: state.joinedGroupIds.filter((id) => id !== groupId),
    });
    flashNotice('Left sample group.');
  };

  const handleBlock = (targetId: string, name: string) => {
    updateState(blockEntity(state, targetId));
    flashNotice(`Blocked ${name}. Hidden in both directions.`);
  };

  const handleReportSubmit = (reason: string) => {
    if (!reportTarget) return;
    updateState({
      ...state,
      reportedIds: state.reportedIds.includes(reportTarget.id)
        ? state.reportedIds
        : [...state.reportedIds, reportTarget.id],
    });
    flashNotice(`Reported ${reportTarget.name} (${reason}) — preview saved.`);
    setReportTarget(null);
  };

  const handleToggleFollow = (creatorId: string) => {
    const exists = state.followedCreatorIds.includes(creatorId);
    updateState({
      ...state,
      followedCreatorIds: exists
        ? state.followedCreatorIds.filter((id) => id !== creatorId)
        : [...state.followedCreatorIds, creatorId],
    });
  };

  const handleToggleSaveRoutine = (creatorId: string) => {
    const exists = state.savedRoutineIds.includes(creatorId);
    updateState({
      ...state,
      savedRoutineIds: exists
        ? state.savedRoutineIds.filter((id) => id !== creatorId)
        : [...state.savedRoutineIds, creatorId],
    });
  };

  const handleAdaptRoutine = (creator: SampleTrendsetter) => {
    const prefs = getStoredPreferences();
    if (!prefs) {
      navigate('/onboarding');
      return;
    }

    const nextVersion = (getStoredActivePlan()?.version ?? 0) + 1;
    // Adapt through the deterministic rules engine to match user's level & equipment (FR-124)
    const adapted = generateRulesPlan(
      { ...prefs, goal: creator.goal },
      EXERCISES,
      { version: nextVersion },
    );
    const draft = {
      ...adapted,
      reason: `Adapted from ${creator.displayName} ("${creator.routineTitle}") to match your ${prefs.environment} equipment and level. Credit: ${creator.credit}.`,
      acceptedAt: null,
    };
    setStoredDraftPlan(draft);
    navigate('/plan');
  };

  const filteredGroups = filterSampleGroups(
    SAMPLE_LOCAL_GROUPS,
    filters,
    state.blockedIds,
  );
  const visibleCreators = SAMPLE_TRENDSETTERS.filter((c) =>
    isVisibleAfterBlock(c.id, state.blockedIds),
  );

  const allSampleNames: Record<string, string> = Object.fromEntries([
    ...SAMPLE_LOCAL_GROUPS.map((g) => [g.id, g.name]),
    ...SAMPLE_TRENDSETTERS.map((c) => [c.id, c.displayName]),
  ]);

  return (
    <div className="space-y-5">
      <header className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => navigate('/toli')}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-white/[0.1] bg-white/[0.04] px-3.5 text-xs font-semibold text-text-main hover:bg-white/[0.08]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Toli
          </button>
          <SampleBadge label="Sample data · P2 preview" />
        </div>

        <h1 className="text-[28px] font-extrabold tracking-tight text-text-main">
          Discover
        </h1>
        <p className="text-xs leading-relaxed text-text-secondary">
          Future roadmap preview using <strong className="text-text-main">sample data only</strong>.
          No chat, no public posts, no body type matching, no GPS, and no real
          users&apos; data.
        </p>
      </header>

      {notice && (
        <div
          role="status"
          className="rounded-xl border border-accent/35 bg-accent/10 px-3.5 py-2.5 text-center text-xs font-bold text-accent"
        >
          {notice}
        </div>
      )}

      {/* Opt-in switch (FR-120: strictly OFF by default) */}
      <Card className="flex items-center justify-between gap-3">
        <div className="space-y-0.5">
          <p className="flex items-center gap-1.5 text-xs font-bold text-text-main">
            <ShieldCheck className="h-4 w-4 text-accent" aria-hidden="true" />
            Local discovery (opt-in)
          </p>
          <p className="text-[11px] leading-snug text-text-secondary">
            Off by default. Uses broad area, schedule, and goal only — never
            exact location or body type.
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={state.optIn}
          onClick={handleToggleOptIn}
          className={[
            'min-h-[44px] shrink-0 rounded-full border px-4 text-xs font-bold transition-colors',
            state.optIn
              ? 'border-accent bg-accent text-accent-ink'
              : 'border-white/[0.14] bg-white/[0.04] text-text-secondary',
          ].join(' ')}
        >
          {state.optIn ? 'On' : 'Off'}
        </button>
      </Card>

      {/* Safety bar: Blocked list */}
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="text-text-secondary">
          Safety controls active (sample preview)
        </span>
        <button
          type="button"
          onClick={() => setBlockedSheetOpen(true)}
          className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-white/[0.12] bg-white/[0.04] px-3 text-[11px] font-bold text-text-main hover:bg-white/[0.08]"
        >
          <Ban className="h-3.5 w-3.5 text-amber-200" aria-hidden="true" />
          Blocked ({state.blockedIds.length})
        </button>
      </div>

      {/* Tabs */}
      <div
        className="grid grid-cols-2 gap-1.5 rounded-full border border-white/[0.1] bg-white/[0.03] p-1"
        role="tablist"
        aria-label="Discover tabs"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'groups'}
          onClick={() => setTab('groups')}
          className={[
            'min-h-[44px] rounded-full text-xs font-bold transition-colors',
            tab === 'groups'
              ? 'bg-accent text-accent-ink'
              : 'text-text-secondary hover:text-text-main',
          ].join(' ')}
        >
          Local groups
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'trendsetters'}
          onClick={() => setTab('trendsetters')}
          className={[
            'min-h-[44px] rounded-full text-xs font-bold transition-colors',
            tab === 'trendsetters'
              ? 'bg-accent text-accent-ink'
              : 'text-text-secondary hover:text-text-main',
          ].join(' ')}
        >
          Trendsetters
        </button>
      </div>

      {/* LOCAL GROUPS TAB */}
      {tab === 'groups' && (
        <div className="space-y-4">
          {!state.optIn ? (
            <EmptyState
              icon={<Compass className="h-5 w-5" aria-hidden="true" />}
              title="Discovery is off"
              description="Turn on the opt-in switch above to preview sample local groups. Nothing is ever shared automatically."
              action={
                <PillButton className="w-full" onClick={handleToggleOptIn}>
                  Preview sample groups
                </PillButton>
              }
            />
          ) : (
            <>
              {/* Filters (no body type, no GPS) */}
              <Card className="space-y-3">
                <input
                  type="text"
                  value={filters.areaQuery}
                  onChange={(e) =>
                    setFilters((f) => ({ ...f, areaQuery: e.target.value }))
                  }
                  placeholder="Broad area or gym name..."
                  aria-label="Filter by broad area or gym name"
                  className="min-h-[44px] w-full rounded-button border border-white/[0.12] bg-white/[0.04] px-3.5 text-xs text-text-main placeholder:text-text-secondary/60 focus:border-accent"
                />
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <select
                    aria-label="Filter by goal"
                    value={filters.goal}
                    onChange={(e) =>
                      setFilters((f) => ({
                        ...f,
                        goal: e.target.value as GoalOption | 'all',
                      }))
                    }
                    className="min-h-[42px] rounded-button border border-white/[0.12] bg-[#0E1410] px-2.5 text-text-main"
                  >
                    <option value="all">All goals</option>
                    <option value="general_fitness">General fitness</option>
                    <option value="strength">Strength</option>
                    <option value="build_routine">Build routine</option>
                    <option value="stay_active">Stay active</option>
                  </select>
                  <select
                    aria-label="Filter by level"
                    value={filters.level}
                    onChange={(e) =>
                      setFilters((f) => ({
                        ...f,
                        level: e.target.value as ExperienceOption | 'all',
                      }))
                    }
                    className="min-h-[42px] rounded-button border border-white/[0.12] bg-[#0E1410] px-2.5 text-text-main"
                  >
                    <option value="all">All levels</option>
                    <option value="never">New / restarting</option>
                    <option value="some">Some experience</option>
                  </select>
                  <select
                    aria-label="Filter by workout time"
                    value={filters.workoutTime}
                    onChange={(e) =>
                      setFilters((f) => ({
                        ...f,
                        workoutTime: e.target.value as DiscoverFilters['workoutTime'],
                      }))
                    }
                    className="min-h-[42px] rounded-button border border-white/[0.12] bg-[#0E1410] px-2.5 text-text-main"
                  >
                    <option value="all">Any time</option>
                    <option value="morning">Morning</option>
                    <option value="afternoon">Afternoon</option>
                    <option value="evening">Evening</option>
                  </select>
                  <select
                    aria-label="Optional adult age band"
                    value={filters.ageBand}
                    onChange={(e) =>
                      setFilters((f) => ({
                        ...f,
                        ageBand: e.target.value as AdultAgeBand | 'all',
                      }))
                    }
                    className="min-h-[42px] rounded-button border border-white/[0.12] bg-[#0E1410] px-2.5 text-text-main"
                  >
                    <option value="all">Any adult band</option>
                    <option value="18-24">18–24</option>
                    <option value="25-34">25–34</option>
                    <option value="35-44">35–44</option>
                    <option value="45+">45+</option>
                  </select>
                </div>
              </Card>

              {filteredGroups.length === 0 ? (
                <EmptyState
                  title="No matching sample groups"
                  description="Try clearing a filter or check your Blocked list."
                />
              ) : (
                <div className="space-y-3">
                  {filteredGroups.map((group) => {
                    const requested = state.requestedGroupIds.includes(group.id);
                    const joined = state.joinedGroupIds.includes(group.id);
                    const reported = state.reportedIds.includes(group.id);

                    return (
                      <Card key={group.id} className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h2 className="text-sm font-extrabold text-text-main">
                              {group.name}
                            </h2>
                            <p className="text-[11px] text-text-secondary">
                              {group.broadArea} · {group.gymName}
                            </p>
                          </div>
                          <SampleBadge label="Sample" />
                        </div>

                        <p className="text-[11px] text-text-secondary">
                          {group.workoutTime} · {group.goal.replace(/_/g, ' ')} ·{' '}
                          {group.memberCount}/5 members
                          {group.ageBand ? ` · ${group.ageBand}` : ''}
                        </p>

                        <div className="flex flex-wrap gap-2">
                          {joined ? (
                            <SecondaryButton
                              onClick={() => handleLeaveGroup(group.id)}
                              className="text-xs"
                            >
                              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                              Leave
                            </SecondaryButton>
                          ) : requested ? (
                            <PillButton onClick={() => handleAcceptRequest(group.id)}>
                              <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                              Accept (demo)
                            </PillButton>
                          ) : (
                            <PillButton onClick={() => handleRequestJoin(group.id)}>
                              <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                              Request join
                            </PillButton>
                          )}

                          <SecondaryButton
                            onClick={() => handleBlock(group.id, group.name)}
                            className="text-xs"
                          >
                            <Ban className="h-3.5 w-3.5" aria-hidden="true" />
                            Block
                          </SecondaryButton>

                          <SecondaryButton
                            disabled={reported}
                            onClick={() =>
                              setReportTarget({ id: group.id, name: group.name })
                            }
                            className="text-xs"
                          >
                            <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                            {reported ? 'Reported' : 'Report'}
                          </SecondaryButton>
                        </div>
                      </Card>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* TRENDSETTERS TAB (FR-123, FR-124) */}
      {tab === 'trendsetters' && (
        <div className="space-y-3">
          {visibleCreators.map((creator) => {
            const followed = state.followedCreatorIds.includes(creator.id);
            const saved = state.savedRoutineIds.includes(creator.id);
            return (
              <Card key={creator.id} className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-extrabold text-text-main">
                      {creator.displayName}
                    </h2>
                    <p className="text-[11px] text-text-secondary">
                      {creator.focus}
                    </p>
                  </div>
                  <SampleBadge label="Sample" />
                </div>

                <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3">
                  <p className="text-xs font-bold text-text-main">
                    {creator.routineTitle}
                  </p>
                  <p className="mt-1 text-[11px] text-text-secondary">
                    Credit: {creator.credit}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <PillButton onClick={() => handleAdaptRoutine(creator)}>
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    Adapt to my plan
                  </PillButton>
                  <SecondaryButton
                    onClick={() => handleToggleFollow(creator.id)}
                    className="text-xs"
                  >
                    {followed ? 'Following' : 'Follow'}
                  </SecondaryButton>
                  <SecondaryButton
                    onClick={() => handleToggleSaveRoutine(creator.id)}
                    className="text-xs"
                  >
                    <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                    {saved ? 'Saved' : 'Save'}
                  </SecondaryButton>
                  <SecondaryButton
                    onClick={() => handleBlock(creator.id, creator.displayName)}
                    className="text-xs"
                  >
                    <Ban className="h-3.5 w-3.5" aria-hidden="true" />
                    Block
                  </SecondaryButton>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Report sheet */}
      <BottomSheet
        open={Boolean(reportTarget)}
        onClose={() => setReportTarget(null)}
        title={`Report ${reportTarget?.name ?? ''}`}
      >
        <p>Select a reason (saved locally in this sample preview).</p>
        <div className="space-y-2">
          {REPORT_REASONS.map((reason) => (
            <SecondaryButton
              key={reason}
              fullWidth
              onClick={() => handleReportSubmit(reason)}
            >
              {reason}
            </SecondaryButton>
          ))}
        </div>
      </BottomSheet>

      {/* Blocked list sheet */}
      <BottomSheet
        open={blockedSheetOpen}
        onClose={() => setBlockedSheetOpen(false)}
        title="Blocked list"
      >
        {state.blockedIds.length === 0 ? (
          <p>No blocked groups or creators.</p>
        ) : (
          <ul className="space-y-2">
            {state.blockedIds.map((id) => (
              <li
                key={id}
                className="flex items-center justify-between gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2"
              >
                <span className="truncate text-xs font-semibold text-text-main">
                  {allSampleNames[id] ?? id}
                </span>
                <SecondaryButton
                  className="min-h-[36px] px-3 text-xs"
                  onClick={() => updateState(unblockEntity(state, id))}
                >
                  Unblock
                </SecondaryButton>
              </li>
            ))}
          </ul>
        )}
        <PrimaryButton onClick={() => setBlockedSheetOpen(false)}>
          Done
        </PrimaryButton>
      </BottomSheet>
    </div>
  );
}
