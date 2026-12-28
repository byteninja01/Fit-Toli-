import type { DemoSquad } from '../lib/types';

/**
 * FR-006, FR-066, R-07: Clearly labelled sample/demo squad for solo evaluators.
 * NEVER mix these records with real user records.
 */
export const DEMO_SQUAD: DemoSquad = {
  name: 'Starter Demo Toli',
  checkpointTarget: 30,
  isSample: true,
  members: [
    {
      id: 'demo-member-1',
      nickname: 'Sam (Sample)',
      avatarColour: '#60A5FA',
      trailSteps: 9,
      lastSessionLabel: '2 days ago',
      isSample: true,
    },
    {
      id: 'demo-member-2',
      nickname: 'Priya (Sample)',
      avatarColour: '#34D399',
      trailSteps: 7,
      lastSessionLabel: 'Yesterday',
      isSample: true,
    },
    {
      id: 'demo-member-3',
      nickname: 'Kabir (Sample)',
      avatarColour: '#FBBF24',
      trailSteps: 5,
      lastSessionLabel: '3 days ago',
      isSample: true,
    },
  ],
};
