import type { CommunityEvent } from '../lib/types';

/**
 * Sample community events (clearly labelled with SampleBadge in UI).
 * Demonstrates Sunday Runs, Morning Runs, badminton/cricket meetups,
 * sponsor-perk previews (coffee), and organizer/participant certificates.
 * No real payments, exact GPS coordinates, or live sponsors in this prototype.
 */
export const SAMPLE_COMMUNITY_EVENTS: readonly CommunityEvent[] = [
  {
    id: 'evt-sunday-coffee-run',
    title: 'Sunday Sunrise Coffee Run',
    category: 'running',
    scheduleLabel: 'Every Sunday · 6:30 AM',
    broadArea: 'City Park Gate (broad area)',
    description:
      'Friendly 5K jog or brisk walk at your own pace. Finish together, grab coffee, and earn a digital finisher certificate.',
    sponsorPreview: 'Roast & Pace Co. (sample sponsor)',
    perkLabel: 'Free filter coffee for finishers (preview)',
    distanceOrFormat: '5K run / walk',
    spotsTaken: 38,
    spotsMax: 60,
    certificateTitle: 'Sunday Sunrise 5K Finisher',
    isSample: true,
  },
  {
    id: 'evt-daily-morning-run',
    title: 'Every Morning 20-Min Run Club',
    category: 'running',
    scheduleLabel: 'Mon–Sat · 6:15 AM',
    broadArea: 'Lakefront Track (broad area)',
    description:
      'Short, beginner-safe morning run & stretch loop designed to build a daily groove without burnout.',
    sponsorPreview: 'FitToli Local Captains (sample)',
    perkLabel: 'Morning streak stamp + water refill',
    distanceOrFormat: '2–3 km easy pace',
    spotsTaken: 19,
    spotsMax: 30,
    certificateTitle: 'Morning Run Club Finisher',
    isSample: true,
  },
  {
    id: 'evt-sunday-badminton',
    title: 'Weekend Smash Badminton Social',
    category: 'badminton',
    scheduleLabel: 'Saturdays · 7:30 AM',
    broadArea: 'Community Indoor Courts',
    description:
      'Doubles rotation for all skill levels — bring a racket, swap partners each game, and log rallies toward your profile.',
    sponsorPreview: 'ShuttleUp Sports (sample sponsor)',
    perkLabel: 'Fresh shuttle packs provided (preview)',
    distanceOrFormat: '90-min doubles social',
    spotsTaken: 12,
    spotsMax: 16,
    certificateTitle: 'Weekend Badminton Participant',
    isSample: true,
  },
  {
    id: 'evt-box-cricket',
    title: 'Twilight Box Cricket Friendly',
    category: 'cricket',
    scheduleLabel: 'Fridays · 7:00 PM',
    broadArea: 'Neighbourhood Turf Arena',
    description:
      'Casual 6-a-side tennis-ball cricket under the lights. Mixed teams formed on arrival — pure fun and cardio.',
    sponsorPreview: 'Chai & Sixes (sample sponsor)',
    perkLabel: 'Post-match masala chai (preview)',
    distanceOrFormat: '6-overs-a-side knockout',
    spotsTaken: 18,
    spotsMax: 24,
    certificateTitle: 'Twilight Box Cricket Player',
    isSample: true,
  },
  {
    id: 'evt-walk-mobility',
    title: 'Sunday Reset Walk & Mobility',
    category: 'walking',
    scheduleLabel: 'Sundays · 8:00 AM',
    broadArea: 'Botanical Walkway',
    description:
      'Zero-pressure 30-minute brisk walk followed by gentle shoulder and hip mobility. Great for rest days.',
    perkLabel: 'Digital Reset Badge + certificate',
    distanceOrFormat: '30-min walk + stretch',
    spotsTaken: 14,
    spotsMax: 25,
    certificateTitle: 'Sunday Reset Walk Finisher',
    isSample: true,
  },
] as const;
