import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  DEFAULT_DISCOVER_STATE,
  blockEntity,
  filterSampleGroups,
  isVisibleAfterBlock,
  unblockEntity,
} from './discover.ts';
import type { SampleLocalGroup } from '../data/discoverSamples.ts';

const sampleGroups: SampleLocalGroup[] = [
  {
    id: 'g1',
    name: 'Morning Walkers (Sample)',
    broadArea: 'South Delhi',
    gymName: 'Park',
    workoutTime: 'morning',
    goal: 'stay_active',
    level: 'never',
    ageBand: '18-24',
    memberCount: 3,
    isSample: true,
  },
  {
    id: 'g2',
    name: 'Evening Strength (Sample)',
    broadArea: 'Indiranagar',
    gymName: 'Hub Gym',
    workoutTime: 'evening',
    goal: 'strength',
    level: 'some',
    ageBand: '25-34',
    memberCount: 4,
    isSample: true,
  },
];

describe('Discover privacy & block controls (FR-120 to FR-125)', () => {
  it('defaults discovery opt-in to OFF (FR-120)', () => {
    assert.equal(DEFAULT_DISCOVER_STATE.optIn, false);
  });

  it('block hides both ways and removes pending requests/joins/follows (FR-125)', () => {
    const start = {
      ...DEFAULT_DISCOVER_STATE,
      optIn: true,
      requestedGroupIds: ['g1', 'g2'],
      joinedGroupIds: ['g1'],
      followedCreatorIds: ['g1'],
    };
    const afterBlock = blockEntity(start, 'g1');

    assert.equal(isVisibleAfterBlock('g1', afterBlock.blockedIds), false);
    assert.ok(!afterBlock.requestedGroupIds.includes('g1'));
    assert.ok(!afterBlock.joinedGroupIds.includes('g1'));
    assert.ok(!afterBlock.followedCreatorIds.includes('g1'));

    const filtered = filterSampleGroups(
      sampleGroups,
      {
        goal: 'all',
        level: 'all',
        workoutTime: 'all',
        areaQuery: '',
        ageBand: 'all',
      },
      afterBlock.blockedIds,
    );
    assert.equal(filtered.length, 1);
    assert.equal(filtered[0]?.id, 'g2');

    const unblocked = unblockEntity(afterBlock, 'g1');
    assert.equal(isVisibleAfterBlock('g1', unblocked.blockedIds), true);
  });

  it('filters by broad area, goal, level, workout time, and adult age band', () => {
    const res = filterSampleGroups(
      sampleGroups,
      {
        goal: 'strength',
        level: 'some',
        workoutTime: 'evening',
        areaQuery: 'hub',
        ageBand: '25-34',
      },
      [],
    );
    assert.equal(res.length, 1);
    assert.equal(res[0]?.id, 'g2');
  });
});
