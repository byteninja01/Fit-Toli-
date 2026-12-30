import { useState } from 'react';
import { ArrowLeft, Check } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { EXERCISES } from '../../lib/exercises';
import { SPORT_INTERESTS, updateProfileIdentity } from '../../lib/identity';
import { generateRulesPlan } from '../../lib/rules';
import {
  getStoredActivePlan,
  getStoredPreferences,
  getStoredProfile,
  setStoredDraftPlan,
  setStoredPreferences,
} from '../../lib/storage';
import { enqueueSyncMutation } from '../../lib/syncQueue';
import type {
  DaysPerWeekOption,
  DurationMinutesOption,
  EnvironmentOption,
  EquipmentOption,
  ExperienceOption,
  GoalOption,
  SportInterestId,
  UserPreferences,
} from '../../lib/types';
import { Card, PrimaryButton, ProgressBar, SecondaryButton } from '../../ui';

const GOAL_OPTIONS: Array<{ id: GoalOption; title: string; subtitle: string }> = [
  {
    id: 'general_fitness',
    title: 'General fitness',
    subtitle: 'Move well, build stamina, and feel stronger.',
  },
  {
    id: 'strength',
    title: 'Build strength',
    subtitle: 'Simple full-body lifts with gentle progression.',
  },
  {
    id: 'build_routine',
    title: 'Build a routine',
    subtitle: 'Short, approachable sessions that are easy to repeat.',
  },
  {
    id: 'stay_active',
    title: 'Stay active',
    subtitle: 'Mix light strength, walking, and mobility.',
  },
];

const EXPERIENCE_OPTIONS: Array<{
  id: ExperienceOption;
  title: string;
  subtitle: string;
}> = [
  {
    id: 'never',
    title: 'Brand new or restarting',
    subtitle: 'Start simple with clear cues and lighter volume.',
  },
  {
    id: 'some',
    title: 'Some prior experience',
    subtitle: 'Comfortable with basic movements and ready for steady sets.',
  },
];

const DAYS_OPTIONS: DaysPerWeekOption[] = [2, 3, 4];
const DURATION_OPTIONS: DurationMinutesOption[] = [10, 20, 30, 45];

const EQUIPMENT_BY_ENV: Record<
  EnvironmentOption,
  Array<{ id: EquipmentOption; label: string }>
> = {
  home: [
    { id: 'bodyweight', label: 'Bodyweight (always included)' },
    { id: 'dumbbells', label: 'Dumbbells' },
    { id: 'resistance_band', label: 'Resistance band' },
  ],
  gym: [
    { id: 'bodyweight', label: 'Bodyweight (always included)' },
    { id: 'dumbbells', label: 'Dumbbells' },
    { id: 'machine', label: 'Machines & treadmill' },
    { id: 'cable', label: 'Cable station' },
  ],
};

/**
 * FR-010 to FR-015: Four short onboarding steps (< 60s target).
 * Generates a draft rules-based plan (never active until accepted, FR-036).
 */
export function OnboardingPage() {
  const navigate = useNavigate();
  const existing = getStoredPreferences();

  const [step, setStep] = useState(1);
  const [goal, setGoal] = useState<GoalOption>(existing?.goal ?? 'general_fitness');
  const [experience, setExperience] = useState<ExperienceOption>(
    existing?.experience ?? 'never',
  );
  const [daysPerWeek, setDaysPerWeek] = useState<DaysPerWeekOption>(
    existing?.daysPerWeek ?? 3,
  );
  const [durationMinutes, setDurationMinutes] = useState<DurationMinutesOption>(
    existing?.durationMinutes ?? 20,
  );
  const [environment, setEnvironment] = useState<EnvironmentOption>(
    existing?.environment ?? 'home',
  );
  const [equipment, setEquipment] = useState<EquipmentOption[]>(
    existing?.equipment ?? ['bodyweight'],
  );
  const [interests, setInterests] = useState<SportInterestId[]>(
    () => existing?.interests ?? getStoredProfile()?.interests ?? ['gym'],
  );
  const [planningNote, setPlanningNote] = useState(existing?.planningNote ?? '');

  const toggleInterest = (id: SportInterestId) => {
    setInterests((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleEnvironmentChange = (nextEnv: EnvironmentOption) => {
    setEnvironment(nextEnv);
    const allowed = new Set(EQUIPMENT_BY_ENV[nextEnv].map((item) => item.id));
    setEquipment((prev) => {
      const kept = prev.filter((item) => allowed.has(item));
      return kept.includes('bodyweight') ? kept : ['bodyweight', ...kept];
    });
  };

  const toggleEquipment = (id: EquipmentOption) => {
    if (id === 'bodyweight') return;
    setEquipment((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleNext = () => {
    if (step < 4) {
      setStep((current) => current + 1);
      return;
    }

    const prefs: UserPreferences = {
      goal,
      experience,
      daysPerWeek,
      durationMinutes,
      environment,
      equipment: equipment.includes('bodyweight')
        ? equipment
        : ['bodyweight', ...equipment],
      interests,
      planningNote: planningNote.trim() ? planningNote.trim().slice(0, 200) : undefined,
      updatedAt: new Date().toISOString(),
    };

    const nextVersion = (getStoredActivePlan()?.version ?? 0) + 1;
    const draftPlan = generateRulesPlan(prefs, EXERCISES, { version: nextVersion });

    setStoredPreferences(prefs);
    setStoredDraftPlan(draftPlan);
    updateProfileIdentity({ interests });

    enqueueSyncMutation({
      clientMutationId: `preferences:${prefs.updatedAt}`,
      entity: 'preferences',
      action: 'upsert',
      payload: {
        goal: prefs.goal,
        experience: prefs.experience,
        days_per_week: prefs.daysPerWeek,
        duration_minutes: prefs.durationMinutes,
        environment: prefs.environment,
        equipment: prefs.equipment,
        planning_note: prefs.planningNote ?? null,
      },
    });

    navigate('/plan', { replace: true });
  };

  return (
    <div className="space-y-6 py-2">
      <header className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((current) => current - 1)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-white/[0.1] bg-white/[0.04] px-3.5 text-xs font-semibold text-text-main hover:bg-white/[0.08]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back
            </button>
          ) : (
            <span className="text-xs font-bold uppercase tracking-widest text-accent">
              Quick setup
            </span>
          )}
          <span className="text-xs font-semibold tabular-nums text-text-secondary">
            Step {step} of 4
          </span>
        </div>
        <ProgressBar value={step} max={4} label="Setup progress" showValue={false} />
      </header>

      {step === 1 && (
        <section className="space-y-4">
          <div className="space-y-1">
            <h1 className="text-2xl font-extrabold tracking-tight text-text-main">
              What&apos;s your main goal?
            </h1>
            <p className="text-sm text-text-secondary">
              You can change this anytime.
            </p>
          </div>
          <div className="space-y-2.5" role="radiogroup" aria-label="Main goal">
            {GOAL_OPTIONS.map((option) => {
              const selected = goal === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setGoal(option.id)}
                  className={[
                    'flex min-h-[64px] w-full items-center justify-between gap-3 rounded-card border p-4 text-left transition-colors',
                    selected
                      ? 'border-accent bg-accent/10'
                      : 'border-white/[0.09] bg-white/[0.03] hover:bg-white/[0.06]',
                  ].join(' ')}
                >
                  <div>
                    <p className="text-sm font-bold text-text-main">{option.title}</p>
                    <p className="mt-0.5 text-xs text-text-secondary">
                      {option.subtitle}
                    </p>
                  </div>
                  {selected && (
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent text-accent-ink">
                      <Check className="h-4 w-4" strokeWidth={3} aria-hidden="true" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <Card className="space-y-2.5">
            <div className="space-y-0.5">
              <p className="text-xs font-bold uppercase tracking-wider text-text-secondary">
                Sports &amp; activities you enjoy (multi-choice)
              </p>
              <p className="text-[11px] text-text-secondary">
                FitToli isn&apos;t just gym — pick everything you play or want to try.
              </p>
            </div>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Sport interests">
              {SPORT_INTERESTS.map((sport) => {
                const selected = interests.includes(sport.id);
                return (
                  <button
                    key={sport.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleInterest(sport.id)}
                    className={[
                      'inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-3 text-xs font-bold transition-colors active:scale-95',
                      selected
                        ? 'border-accent bg-accent text-accent-ink'
                        : 'border-white/[0.12] bg-white/[0.04] text-text-main hover:bg-white/[0.08]',
                    ].join(' ')}
                  >
                    <span aria-hidden="true">{sport.emoji}</span>
                    <span>{sport.label}</span>
                  </button>
                );
              })}
            </div>
          </Card>
        </section>
      )}

      {step === 2 && (
        <section className="space-y-4">
          <div className="space-y-1">
            <h1 className="text-2xl font-extrabold tracking-tight text-text-main">
              How experienced are you?
            </h1>
            <p className="text-sm text-text-secondary">
              We&apos;ll match the starting movements and volume to you.
            </p>
          </div>
          <div className="space-y-2.5" role="radiogroup" aria-label="Experience level">
            {EXPERIENCE_OPTIONS.map((option) => {
              const selected = experience === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setExperience(option.id)}
                  className={[
                    'flex min-h-[72px] w-full items-center justify-between gap-3 rounded-card border p-4 text-left transition-colors',
                    selected
                      ? 'border-accent bg-accent/10'
                      : 'border-white/[0.09] bg-white/[0.03] hover:bg-white/[0.06]',
                  ].join(' ')}
                >
                  <div>
                    <p className="text-sm font-bold text-text-main">{option.title}</p>
                    <p className="mt-0.5 text-xs text-text-secondary">
                      {option.subtitle}
                    </p>
                  </div>
                  {selected && (
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent text-accent-ink">
                      <Check className="h-4 w-4" strokeWidth={3} aria-hidden="true" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {step === 3 && (
        <section className="space-y-5">
          <div className="space-y-1">
            <h1 className="text-2xl font-extrabold tracking-tight text-text-main">
              Pick your weekly rhythm
            </h1>
            <p className="text-sm text-text-secondary">
              Start small — consistency beats intensity.
            </p>
          </div>

          <Card className="space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-text-secondary">
              Days per week
            </p>
            <div className="grid grid-cols-3 gap-2.5" role="radiogroup" aria-label="Days per week">
              {DAYS_OPTIONS.map((days) => {
                const selected = daysPerWeek === days;
                return (
                  <button
                    key={days}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setDaysPerWeek(days)}
                    className={[
                      'min-h-[52px] rounded-button border text-center font-extrabold tabular-nums transition-colors',
                      selected
                        ? 'border-accent bg-accent text-accent-ink'
                        : 'border-white/[0.1] bg-white/[0.04] text-text-main hover:bg-white/[0.08]',
                    ].join(' ')}
                  >
                    {days} days
                  </button>
                );
              })}
            </div>
          </Card>

          <Card className="space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-text-secondary">
              Minutes per session
            </p>
            <div
              className="grid grid-cols-2 gap-2.5"
              role="radiogroup"
              aria-label="Session duration"
            >
              {DURATION_OPTIONS.map((mins) => {
                const selected = durationMinutes === mins;
                return (
                  <button
                    key={mins}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setDurationMinutes(mins)}
                    className={[
                      'min-h-[52px] rounded-button border text-center font-extrabold tabular-nums transition-colors',
                      selected
                        ? 'border-accent bg-accent text-accent-ink'
                        : 'border-white/[0.1] bg-white/[0.04] text-text-main hover:bg-white/[0.08]',
                    ].join(' ')}
                  >
                    {mins} min
                  </button>
                );
              })}
            </div>
          </Card>
        </section>
      )}

      {step === 4 && (
        <section className="space-y-5">
          <div className="space-y-1">
            <h1 className="text-2xl font-extrabold tracking-tight text-text-main">
              Where will you train?
            </h1>
            <p className="text-sm text-text-secondary">
              Every exercise in your plan will match what you pick here.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5" role="radiogroup" aria-label="Environment">
            {(['home', 'gym'] as const).map((env) => {
              const selected = environment === env;
              return (
                <button
                  key={env}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => handleEnvironmentChange(env)}
                  className={[
                    'min-h-[52px] rounded-button border text-sm font-extrabold capitalize transition-colors',
                    selected
                      ? 'border-accent bg-accent text-accent-ink'
                      : 'border-white/[0.1] bg-white/[0.04] text-text-main hover:bg-white/[0.08]',
                  ].join(' ')}
                >
                  {env}
                </button>
              );
            })}
          </div>

          <Card className="space-y-2.5">
            <p className="text-xs font-bold uppercase tracking-wider text-text-secondary">
              Available equipment
            </p>
            <div className="space-y-2">
              {EQUIPMENT_BY_ENV[environment].map((item) => {
                const checked =
                  item.id === 'bodyweight' || equipment.includes(item.id);
                return (
                  <label
                    key={item.id}
                    className={[
                      'flex min-h-[48px] cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm',
                      checked
                        ? 'border-accent/40 bg-accent/10 text-text-main'
                        : 'border-white/[0.08] bg-white/[0.02] text-text-secondary',
                    ].join(' ')}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={item.id === 'bodyweight'}
                      onChange={() => toggleEquipment(item.id)}
                      className="h-4 w-4 accent-[#B7FF00]"
                    />
                    <span className="font-medium">{item.label}</span>
                  </label>
                );
              })}
            </div>
          </Card>

          <Card className="space-y-2">
            <label
              htmlFor="fittoli-plan-note"
              className="block text-xs font-bold uppercase tracking-wider text-text-secondary"
            >
              Optional note (max 200 chars)
            </label>
            <textarea
              id="fittoli-plan-note"
              rows={2}
              maxLength={200}
              value={planningNote}
              onChange={(event) => setPlanningNote(event.target.value)}
              placeholder="e.g. Busy Thursdays, prefer gentle mornings"
              className="w-full resize-none rounded-button border border-white/[0.1] bg-white/[0.03] px-3.5 py-2.5 text-sm text-text-main placeholder:text-text-secondary/60 focus:border-accent"
            />
          </Card>
        </section>
      )}

      <div className="space-y-2.5">
        <PrimaryButton onClick={handleNext}>
          {step < 4 ? 'Continue' : 'Preview my weekly plan'}
        </PrimaryButton>
        {existing && (
          <SecondaryButton fullWidth onClick={() => navigate('/plan')}>
            Cancel
          </SecondaryButton>
        )}
      </div>
    </div>
  );
}
