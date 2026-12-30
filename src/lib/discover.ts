import type { AdultAgeBand, SampleLocalGroup } from '../data/discoverSamples.ts';
import type { ExperienceOption, GoalOption } from './types.ts';

export interface DiscoverFilters {
  goal: GoalOption | 'all';
  level: ExperienceOption | 'all';
  workoutTime: 'all' | 'morning' | 'afternoon' | 'evening';
  areaQuery: string;
  ageBand: AdultAgeBand | 'all';
}

export interface DiscoverState {
  /** FR-120: Discovery is strictly OFF by default until explicit user opt-in. */
  optIn: boolean;
  blockedIds: string[];
  reportedIds: string[];
  requestedGroupIds: string[];
  joinedGroupIds: string[];
  followedCreatorIds: string[];
  savedRoutineIds: string[];
}

export const DEFAULT_DISCOVER_STATE: DiscoverState = {
  optIn: false,
  blockedIds: [],
  reportedIds: [],
  requestedGroupIds: [],
  joinedGroupIds: [],
  followedCreatorIds: [],
  savedRoutineIds: [],
};

const STORAGE_KEY = 'fittoli:v1:discover_preview';

export function loadDiscoverState(): DiscoverState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_DISCOVER_STATE;
    const parsed = JSON.parse(raw) as Partial<DiscoverState>;
    return { ...DEFAULT_DISCOVER_STATE, ...parsed };
  } catch {
    return DEFAULT_DISCOVER_STATE;
  }
}

export function saveDiscoverState(state: DiscoverState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors safely.
  }
}

/**
 * FR-125: Two-way block filter. A blocked group or creator is hidden from
 * discovery lists, join requests, and followed/saved views.
 */
export function isVisibleAfterBlock(
  targetId: string,
  blockedIds: string[],
): boolean {
  return !blockedIds.includes(targetId);
}

export function filterSampleGroups(
  groups: SampleLocalGroup[],
  filters: DiscoverFilters,
  blockedIds: string[],
): SampleLocalGroup[] {
  const query = filters.areaQuery.trim().toLowerCase();

  return groups.filter((group) => {
    if (!isVisibleAfterBlock(group.id, blockedIds)) return false;
    if (filters.goal !== 'all' && group.goal !== filters.goal) return false;
    if (filters.level !== 'all' && group.level !== filters.level) return false;
    if (
      filters.workoutTime !== 'all' &&
      group.workoutTime !== filters.workoutTime
    ) {
      return false;
    }
    if (filters.ageBand !== 'all' && group.ageBand !== filters.ageBand) {
      return false;
    }
    if (query) {
      const hay = `${group.broadArea} ${group.gymName} ${group.name}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });
}

export function blockEntity(state: DiscoverState, targetId: string): DiscoverState {
  if (state.blockedIds.includes(targetId)) return state;
  return {
    ...state,
    blockedIds: [...state.blockedIds, targetId],
    requestedGroupIds: state.requestedGroupIds.filter((id) => id !== targetId),
    joinedGroupIds: state.joinedGroupIds.filter((id) => id !== targetId),
    followedCreatorIds: state.followedCreatorIds.filter((id) => id !== targetId),
    savedRoutineIds: state.savedRoutineIds.filter((id) => id !== targetId),
  };
}

export function unblockEntity(state: DiscoverState, targetId: string): DiscoverState {
  return {
    ...state,
    blockedIds: state.blockedIds.filter((id) => id !== targetId),
  };
}
