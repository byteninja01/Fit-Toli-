import type {
  EnvironmentOption,
  ExperienceOption,
  GoalOption,
} from '../lib/types';

export type AdultAgeBand = '18-24' | '25-34' | '35-44' | '45+';

export interface SampleLocalGroup {
  id: string;
  name: string;
  broadArea: string;
  gymName: string;
  workoutTime: 'morning' | 'afternoon' | 'evening';
  goal: GoalOption;
  level: ExperienceOption;
  ageBand?: AdultAgeBand;
  memberCount: number;
  isSample: true;
}

export interface SampleTrendsetter {
  id: string;
  displayName: string;
  credit: string;
  focus: string;
  routineTitle: string;
  goal: GoalOption;
  environment: EnvironmentOption;
  exerciseIds: string[];
  isSample: true;
}

/**
 * FR-120 to FR-122: Sample-only local discovery groups.
 * Zero real users, zero body type, zero GPS, zero exact location.
 */
export const SAMPLE_LOCAL_GROUPS: SampleLocalGroup[] = [
  {
    id: 'sample-group-park-walkers',
    name: 'Sunrise Park Walkers (Sample)',
    broadArea: 'South Delhi (broad area)',
    gymName: 'Open park / home',
    workoutTime: 'morning',
    goal: 'stay_active',
    level: 'never',
    ageBand: '18-24',
    memberCount: 3,
    isSample: true,
  },
  {
    id: 'sample-group-starter-lifts',
    name: 'Evening Starter Lifts (Sample)',
    broadArea: 'Indiranagar (broad area)',
    gymName: 'Community Fitness Hub',
    workoutTime: 'evening',
    goal: 'strength',
    level: 'never',
    ageBand: '25-34',
    memberCount: 4,
    isSample: true,
  },
  {
    id: 'sample-group-lunch-routine',
    name: 'Midday Routine Builders (Sample)',
    broadArea: 'Andheri West (broad area)',
    gymName: 'Home / building gym',
    workoutTime: 'afternoon',
    goal: 'build_routine',
    level: 'some',
    ageBand: '25-34',
    memberCount: 2,
    isSample: true,
  },
  {
    id: 'sample-group-weekend-fitness',
    name: 'Weekend Full-Body Crew (Sample)',
    broadArea: 'Koramangala (broad area)',
    gymName: 'Neighbourhood Gym',
    workoutTime: 'morning',
    goal: 'general_fitness',
    level: 'some',
    ageBand: '35-44',
    memberCount: 3,
    isSample: true,
  },
];

/**
 * FR-123 & FR-124: Sample creator profiles with visible provenance/credit.
 */
export const SAMPLE_TRENDSETTERS: SampleTrendsetter[] = [
  {
    id: 'sample-creator-ananya',
    displayName: 'Ananya (Sample Creator)',
    credit: 'Sample curated routine · inspired by free-exercise-db',
    focus: 'Low-impact full body & mobility',
    routineTitle: 'Gentle 3-Day Desk Reset',
    goal: 'stay_active',
    environment: 'home',
    exerciseIds: [
      'bodyweight_squat',
      'incline_push_up',
      'cat_cow_flow',
      'brisk_walk',
    ],
    isSample: true,
  },
  {
    id: 'sample-creator-rohan',
    displayName: 'Rohan (Sample Creator)',
    credit: 'Sample curated routine · inspired by free-exercise-db',
    focus: 'Beginner strength basics',
    routineTitle: 'Starter Dumbbell & Cable Mix',
    goal: 'strength',
    environment: 'gym',
    exerciseIds: [
      'goblet_squat',
      'dumbbell_rdl',
      'chest_press_machine',
      'seated_cable_row',
    ],
    isSample: true,
  },
];
