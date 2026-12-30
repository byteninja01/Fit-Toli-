export interface FunFact {
  id: string;
  category: 'gym' | 'body' | 'running' | 'myth' | 'history';
  text: string;
  sourceLabel?: string;
}

/**
 * Curated light-hearted fitness trivia shown between workouts to keep FitToli fun.
 * General trivia only — never medical advice (FR-004, NFR-014).
 */
export const FUN_FACTS: readonly FunFact[] = [
  {
    id: 'ff-01',
    category: 'history',
    text: '"Gymnasium" literally translates to "school for naked exercise" in ancient Greek — so at least your gym has a dress code.',
    sourceLabel: 'User curated',
  },
  {
    id: 'ff-02',
    category: 'history',
    text: 'Nineteenth-century gyms often had spectator galleries, meaning people literally bought a vibe to watch strangers sweat.',
    sourceLabel: 'User curated',
  },
  {
    id: 'ff-03',
    category: 'gym',
    text: 'Over 40% of gym-goers use their smartphones while working out, which explains why the bench stays occupied for 20 minutes.',
    sourceLabel: 'User curated',
  },
  {
    id: 'ff-04',
    category: 'gym',
    text: 'A UK survey found 4.9% of people skip the gym over a phobia of spandex — valid.',
    sourceLabel: 'User curated',
  },
  {
    id: 'ff-05',
    category: 'body',
    text: 'You grew an embryonic tail before you were born, vanishing around week 9 and leaving your tailbone as a permanent souvenir.',
    sourceLabel: 'User curated',
  },
  {
    id: 'ff-06',
    category: 'body',
    text: 'Pound for pound, your strongest muscle is the jaw (masseter) — so chewing through tough meals is technically training.',
    sourceLabel: 'User curated',
  },
  {
    id: 'ff-07',
    category: 'body',
    text: 'Your glutes win on sheer size and power, proving the strongest parts of you are the ones you chew with and sit on.',
    sourceLabel: 'User curated',
  },
  {
    id: 'ff-08',
    category: 'body',
    text: 'Humans carry more butt fat than almost any other mammal, and scientists are still piecing together why.',
    sourceLabel: 'User curated',
  },
  {
    id: 'ff-09',
    category: 'gym',
    text: 'Muscle doesn\'t actually grow during your workout — skipping sleep turns a membership into an expensive tiredness subscription.',
    sourceLabel: 'User curated',
  },
  {
    id: 'ff-10',
    category: 'myth',
    text: 'Soreness isn\'t a report card, so limping down the stairs the next morning doesn\'t automatically mean superior gains.',
    sourceLabel: 'User curated',
  },
  {
    id: 'ff-11',
    category: 'myth',
    text: 'Joint pops are usually gas bubbles popping in fluid, not bones grinding like a blender.',
    sourceLabel: 'User curated',
  },
  {
    id: 'ff-12',
    category: 'myth',
    text: 'The "43 muscles to frown vs. 17 to smile" rule is made up — both expressions take roughly the same effort.',
    sourceLabel: 'User curated',
  },
  {
    id: 'ff-13',
    category: 'body',
    text: 'Sitting too long can trigger "gluteal amnesia," where your glutes temporarily forget how to fire properly.',
    sourceLabel: 'User curated',
  },
  {
    id: 'ff-14',
    category: 'myth',
    text: 'Static stretching right before lifting can temporarily dip strength, so dramatic pre-lift splits aren\'t mandatory.',
    sourceLabel: 'User curated',
  },
  {
    id: 'ff-15',
    category: 'myth',
    text: 'Doing 1,000 crunches won\'t spot-reduce belly fat, no matter what late-night ads promise.',
    sourceLabel: 'User curated',
  },
  {
    id: 'ff-16',
    category: 'running',
    text: 'A brisk walk can rival running for heart health when total energy expenditure lines up.',
    sourceLabel: 'User curated',
  },
  {
    id: 'ff-17',
    category: 'running',
    text: 'Dehydration mimics fatigue, so losing just 2% of body weight in water can make a warm-up feel like a marathon.',
    sourceLabel: 'User curated',
  },
  {
    id: 'ff-18',
    category: 'gym',
    text: 'Lifting weights doubles as bone-density training, nudging your skeleton to reinforce itself.',
    sourceLabel: 'User curated',
  },
  {
    id: 'ff-19',
    category: 'myth',
    text: 'A pound of muscle burns roughly three times as many calories as a pound of fat, giving you slightly more snacking leverage.',
    sourceLabel: 'User curated',
  },
  {
    id: 'ff-20',
    category: 'running',
    text: '"Fartlek" is a real running term (Swedish for "speed play"), not a prank someone invented on a treadmill.',
    sourceLabel: 'User curated',
  },
] as const;

export function getFunFactBySeed(seed: number): FunFact {
  const index = Math.abs(Math.floor(seed)) % FUN_FACTS.length;
  return FUN_FACTS[index]!;
}
