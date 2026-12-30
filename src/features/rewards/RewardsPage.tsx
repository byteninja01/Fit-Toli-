import { ArrowLeft, Gift, Sparkles, Trophy } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import rawChallenges from '../../data/challenges.json';
import { getLocalMondayStart } from '../../lib/progressStats';
import { computeRewardLedger, POINTS_RULES, SAMPLE_OFFERS } from '../../lib/rewards';
import { getCompletedSessions } from '../../lib/sessionStorage';
import { getStoredActivePlan } from '../../lib/storage';
import { getCheeredSessionIds } from '../../lib/toliStorage';
import { Card, ProgressBar, SampleBadge } from '../../ui';

interface Challenge {
  id: string;
  title: string;
  description: string;
  targetCount: number;
  metric: 'sessions' | 'planned_sets' | 'cheers';
  pointsReward: number;
  rule: string;
}

const CHALLENGES = rawChallenges as Challenge[];

/**
 * FR-110, FR-111, FR-112 (roadmap preview):
 * Points earned strictly for planned sets, weekly consistency, comeback,
 * and cheering — NEVER extra volume. Sample offers clearly labelled.
 */
export function RewardsPage() {
  const navigate = useNavigate();
  const sessions = getCompletedSessions();
  const activePlan = getStoredActivePlan();
  const weeklyTarget = activePlan?.days.length ?? 3;
  const cheeredIds = getCheeredSessionIds();

  const ledger = computeRewardLedger({
    sessions,
    weeklyTarget,
    cheeredSessionIds: cheeredIds,
  });

  const mondayMs = getLocalMondayStart(new Date()).getTime();
  const weekSessions = sessions.filter(
    (s) => new Date(s.endedAt).getTime() >= mondayMs,
  );
  const weekPlannedSets = weekSessions.reduce(
    (sum, s) => sum + s.plannedSetsCompleted,
    0,
  );

  // Rotate weekly challenge deterministically by current week index
  const weekIndex = Math.floor(mondayMs / (7 * 24 * 60 * 60 * 1000));
  const activeChallenge = CHALLENGES[weekIndex % CHALLENGES.length]!;
  const challengeProgress =
    activeChallenge.metric === 'sessions'
      ? weekSessions.length
      : activeChallenge.metric === 'planned_sets'
        ? weekPlannedSets
        : cheeredIds.length;

  return (
    <div className="space-y-5">
      <header className="space-y-2">
        <button
          type="button"
          onClick={() => navigate('/me')}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-white/[0.1] bg-white/[0.04] px-3.5 text-xs font-semibold text-text-main hover:bg-white/[0.08]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Me
        </button>
        <h1 className="text-[28px] font-extrabold tracking-tight text-text-main">
          Rewards &amp; Challenges
        </h1>
        <p className="text-sm text-text-secondary">
          Points reward planned effort, consistency, comebacks, and cheering —
          never extra volume.
        </p>
      </header>

      {/* Points Total */}
      <Card className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-wider text-text-secondary">
          Your points
        </p>
        <div className="flex items-baseline gap-2">
          <span className="text-4xl font-extrabold tabular-nums text-accent">
            {ledger.totalPoints}
          </span>
          <span className="text-xs font-semibold text-text-secondary">
            pts earned (deduplicated)
          </span>
        </div>
        <p className="text-[11px] leading-relaxed text-text-secondary">
          +{POINTS_RULES.plannedSet} planned set · +{POINTS_RULES.weekConsistency}{' '}
          weekly goal · +{POINTS_RULES.comeback} comeback · +{POINTS_RULES.cheer}{' '}
          cheer (0 pts for extra sets).
        </p>
      </Card>

      {/* Weekly Challenge */}
      <Card className="space-y-3 border-accent/35 bg-accent/10">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-accent">
            <Trophy className="h-4 w-4" aria-hidden="true" />
            Weekly challenge
          </span>
          <span className="text-xs font-extrabold tabular-nums text-accent">
            +{activeChallenge.pointsReward} pts
          </span>
        </div>
        <div className="space-y-1">
          <h2 className="text-base font-extrabold text-text-main">
            {activeChallenge.title}
          </h2>
          <p className="text-xs text-text-secondary">
            {activeChallenge.description}
          </p>
        </div>
        <ProgressBar
          value={challengeProgress}
          max={activeChallenge.targetCount}
          label="This week's progress"
        />
        <p className="text-[11px] text-text-secondary">{activeChallenge.rule}</p>
      </Card>

      {/* Sample Offers (explicitly marked as non-partner previews) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-1.5 text-sm font-bold text-text-main">
            <Gift className="h-4 w-4 text-accent" aria-hidden="true" />
            Concept offers
          </h2>
          <SampleBadge label="Sample offer - no real partner" />
        </div>
        <div className="space-y-2.5">
          {SAMPLE_OFFERS.map((offer) => (
            <Card key={offer.id} className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-extrabold text-text-main">
                    {offer.title}
                  </p>
                  <p className="text-[11px] font-semibold text-amber-200">
                    {offer.label}
                  </p>
                </div>
                <span className="shrink-0 rounded-full border border-white/[0.12] bg-white/[0.04] px-2.5 py-1 text-xs font-extrabold tabular-nums text-accent">
                  {offer.costPoints} pts
                </span>
              </div>
              <p className="text-xs text-text-secondary">{offer.description}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Recent Auditable Points Events */}
      {ledger.events.length > 0 && (
        <Card className="space-y-2.5">
          <h2 className="flex items-center gap-1.5 text-sm font-bold text-text-main">
            <Sparkles className="h-4 w-4 text-accent" aria-hidden="true" />
            Points history
          </h2>
          <ul className="divide-y divide-white/[0.08]">
            {ledger.events.slice(-8).reverse().map((ev) => (
              <li key={ev.eventKey} className="py-2 text-xs first:pt-0 last:pb-0">
                <p className="font-bold text-text-main">{ev.label}</p>
                <p className="text-[11px] text-text-secondary">{ev.rule}</p>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
