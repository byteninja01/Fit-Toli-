export interface ScreenGuide {
  badge: string;
  screenName: string;
  howToUse: string[];
  quickTip: string;
  faydaHeadline: string;
  faydaPoints: string[];
  genzTake: string;
}

const GUIDES: Record<string, ScreenGuide> = {
  '/welcome': {
    badge: 'Start here',
    screenName: 'Welcome',
    howToUse: [
      'Pick any nickname — no real name, email, or password needed.',
      'Choose an avatar colour and tick the 18+ checkbox.',
      'Tap "Continue to FitToli" to build your plan, or hit "Try the demo" to explore right away with sample data.',
    ],
    quickTip: 'On desktop, click directly inside the phone — it is the real live app.',
    faydaHeadline: 'Zero signup friction',
    faydaPoints: [
      'Start moving in seconds instead of fighting OTPs and login walls.',
      'No body weight, photos, DOB, or GPS collected.',
      'Safety notice is clear upfront — honest, non-medical guidance.',
    ],
    genzTake: 'No "sign in with Google" jumpscare. Just vibe, pick a colour, and start.',
  },
  '/onboarding': {
    badge: '4 quick taps',
    screenName: 'Quick Setup',
    howToUse: [
      'Step 1: Pick your main goal.',
      'Step 2: Choose whether you are brand new or have some experience.',
      'Step 3: Select 2–4 days/week and 10/20/30/45 min sessions.',
      'Step 4: Pick Home or Gym + available equipment, then preview your week.',
    ],
    quickTip: 'Every exercise in your generated plan matches only the equipment you select.',
    faydaHeadline: 'Built for real beginners',
    faydaPoints: [
      'Takes under 60 seconds — zero confusing fitness jargon.',
      'Respects short schedules (even 10-minute days count).',
      'Works 100% offline with deterministic rules, even without AI.',
    ],
    genzTake: 'Finally a plan that doesn’t assume you live in a gym 6 days a week.',
  },
  '/plan': {
    badge: 'Editable week',
    screenName: 'Plan Preview',
    howToUse: [
      'Switch between Day 1, Day 2, etc. using the pill tabs.',
      'Tap "Swap" to trade any exercise for one with the same movement pattern.',
      'Tap "Edit sets/reps" to tune volume (1–4 sets, 1–20 reps).',
      'Try "Build with AI" or "Adjust my week" with a short note — then hit "Accept plan" to activate.',
    ],
    quickTip: 'Drafts never replace your active plan until you explicitly tap Accept.',
    faydaHeadline: 'You stay in control',
    faydaPoints: [
      'Plain-language cues right on the card — no Googling exercise names mid-gym.',
      'AI proposals are strictly validated and fall back safely to Standard plan.',
      'All edits persist automatically even after refreshing.',
    ],
    genzTake: 'Hate a move? Swap it in one tap instead of quitting the whole plan.',
  },
  '/today': {
    badge: 'Daily hub',
    screenName: 'Today',
    howToUse: [
      'Check your weekly target ("X of Y this week") at the top.',
      'Tap Ready, Normal, or Tired — picking Tired unlocks Fewer sets or a 10-min version.',
      'Hit "Start" for your next session, or "Not today" with zero guilt.',
      'Accept or dismiss optional progression suggestions when they appear.',
    ],
    quickTip: 'After 4+ inactive days, a supportive Welcome-back banner shows up automatically.',
    faydaHeadline: 'Momentum without guilt',
    faydaPoints: [
      'One obvious action per screen — zero decision fatigue.',
      'Low energy days still move you forward with the 10-min version.',
      'Missed days never wipe out your earned progress.',
    ],
    genzTake: 'Bad sleep? Tap Tired and do 10 mins. Still counts. Zero toxic streak shaming.',
  },
  '/session': {
    badge: 'Live workout',
    screenName: 'Active Session',
    howToUse: [
      'One exercise is shown at a time with prefilled reps/weight.',
      'Tap "Done" once per planned set — the rest timer starts automatically.',
      'Edit reps or weight optionally anytime.',
      'Tap "Pain?" for immediate safety guidance, or "Finish early" to save completed sets.',
    ],
    quickTip: 'Try refreshing mid-session — your exact position and logged sets stay saved.',
    faydaHeadline: 'One-tap logging that sticks',
    faydaPoints: [
      'Double-tap lock prevents duplicate logs or Trail counts.',
      'Extra unplanned sets earn 0 Trail steps so it never pushes overtraining.',
      'Works offline and syncs cleanly when back online.',
    ],
    genzTake: 'Less typing on sweaty screens, more actually finishing your workout.',
  },
  '/session/summary': {
    badge: 'Wrap-up',
    screenName: 'Session Summary',
    howToUse: [
      'Check your earned Toli Trail steps and session duration.',
      'Optionally tap Easy, OK, or Hard to record how it felt.',
      'Head back to Today or jump to Toli to watch your Trail marker move.',
    ],
    quickTip: 'Effort ratings feed gentle, optional progression suggestions on Today.',
    faydaHeadline: 'Reward effort, not ego',
    faydaPoints: [
      'Every completed planned set is clearly counted.',
      'Two consecutive Hard sessions trigger a friendly hold-steady suggestion.',
      'Zero body-shaming or calorie-burn fixation.',
    ],
    genzTake: 'Instant dopamine seeing your Trail steps climb after showing up.',
  },
  '/toli': {
    badge: 'Signature USP',
    screenName: 'Toli Trail',
    howToUse: [
      'Switch between "My Toli" and "Demo Toli (Sample)".',
      'Watch the winding lime Trail, checkpoints, and each friend’s footprints.',
      'Tap "Create a Toli" to generate an invite link, or join with a code (2–5 members).',
      'Send a one-tap Cheer, and toggle optional gentle nudges (off by default).',
    ],
    quickTip: 'If a member leaves, their past Trail steps stay as "Past member".',
    faydaHeadline: 'Friends over followers',
    faydaPoints: [
      'Each friend contributes through their own planned sets — beginners equal pros.',
      'Private weights, reps, and readiness are NEVER shared with squad-mates.',
      'Invite-only small circles feel supportive, not like a crowded leaderboard.',
    ],
    genzTake: 'Way better than a dead WhatsApp gym group — the Trail updates itself.',
  },
  '/me': {
    badge: 'Portfolio',
    screenName: 'Me & Share',
    howToUse: [
      'Review real logged stats: sessions, weeks done, PRs, favourites, and badges.',
      'Toggle "Hide / Show" on the optional Planned-day streak.',
      'Switch Recap between Week and Month.',
      'Tap "Share achievement card" for a Story/Square PNG, or "Draft post" for editable text.',
    ],
    quickTip: 'Tap "Rewards" to view weekly challenges and deduplicated points.',
    faydaHeadline: 'Proof you showed up',
    faydaPoints: [
      'Every single stat traces directly to real completed logs.',
      'Share cards let you pick exact fields — zero body data ever.',
      'Personal bests explain *why* each record changed.',
    ],
    genzTake: 'Clean dark-lime Story cards built for sharing consistency, not flexing abs.',
  },
  '/rewards': {
    badge: 'Points & challenges',
    screenName: 'Rewards',
    howToUse: [
      'Check your deduplicated points total and recent points history.',
      'Track this week’s rotating challenge from challenges.json.',
      'Browse concept partner offers (clearly labelled as sample previews).',
    ],
    quickTip: 'Extra unplanned sets always earn 0 pts — duplicate events never double-count.',
    faydaHeadline: 'Healthy incentives only',
    faydaPoints: [
      'Rewards consistency, comebacks, and cheering friends.',
      'Every earning rule is transparent and auditable.',
      'No fake partner deals — concept offers are honestly marked.',
    ],
    genzTake: 'Points for showing up and hyping your friends, not burning yourself out.',
  },
  '/discover': {
    badge: 'P2 preview',
    screenName: 'Discover & Trendsetters',
    howToUse: [
      'Turn on the opt-in switch (off by default) to browse sample local groups.',
      'Filter by broad area, goal, level, time, or optional adult age band.',
      'Test Block (hides both ways), Report, Leave, and "Blocked list".',
      'Open Trendsetters to Follow, Save, or "Adapt to my plan".',
    ],
    quickTip: 'This entire screen uses clearly labelled sample data — no real users.',
    faydaHeadline: 'Safety built before scale',
    faydaPoints: [
      'Zero body-type matching, zero GPS, zero chat, zero public posts.',
      'Two-way blocking and reporting work before any real discovery launches.',
      'Creator routines always adapt to your own level and equipment as a draft.',
    ],
    genzTake: 'Opt-in only, instant block, zero creeps. How community discovery should work.',
  },
  '/snap': {
    badge: 'FitSnap',
    screenName: 'Snap your day',
    howToUse: [
      'Tap "Take photo" (camera) or "Gallery" to load any gym or sports shot.',
      'Choose your sport tag (Gym, Running, Cricket, Football, Badminton, etc.) and optional caption.',
      'Toggle which stats appear on the Story card (zero body data ever).',
      'Tap "Share to Stories / Friends" or "Save PNG" to post on Instagram Stories or send to your Toli.',
    ],
    quickTip: 'Everything renders locally on canvas — your photo is never uploaded to any server.',
    faydaHeadline: 'BeReal meets gym wins',
    faydaPoints: [
      'Instant 9:16 Story PNG stamped with your real Trail steps, duration, and weekly target.',
      'Works for gym sessions AND any sport (running, cricket, football, badminton).',
      '100% privacy-safe: photo stays on your device until you choose to share it.',
    ],
    genzTake: 'Snap the gym mirror or cricket pitch, slap your stats on it, straight to IG Stories.',
  },
  '/styleguide': {
    badge: 'Design system',
    screenName: 'Styleguide',
    howToUse: [
      'Inspect every exact FitToli colour token and Manrope/Gilroy typography.',
      'Tap buttons, ProgressBar, BottomSheet, EmptyState, and ErrorState to test states.',
      'Check Tab focus rings and 44px+ touch targets.',
    ],
    quickTip: 'Switch back to Welcome or Today via the floating bottom bar.',
    faydaHeadline: 'Cohesive, accessible UI',
    faydaPoints: [
      'Exact dark-forest palette (#050706, #101A10) with electric lime (#B7FF00).',
      'High-contrast text and visible focus indicators.',
      'Mobile-first at 360px with reduced-motion support.',
    ],
    genzTake: 'Looks like a crisp dark-mode product you actually want to open daily.',
  },
};

export function getScreenGuide(pathname: string): ScreenGuide {
  if (pathname.startsWith('/toli/join/')) {
    return GUIDES['/toli']!;
  }
  return GUIDES[pathname] ?? GUIDES['/welcome']!;
}
