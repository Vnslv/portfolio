// PRIV-01: the privacy note in the Links window. The owner's wording (approved 2026-12-05;
// paragraph 3 amended the same day to name the confetti flag, plan 03 Round 4). It must match
// what the live site sends (checked at the plan 03 gate) and what it keeps on the device. At launch
// Vercel Web Analytics and Sentry are off, so it claims neither; turning either on brings its
// sentence back in the same change (owner, plan 03 Round 8, 2026-12-25).
export const privacy = {
  summary: 'Privacy',
  paragraphs: [
    "This site doesn't count visits or send error reports, and it sets no cookies. Your browser talks only to the site itself.",
    "Your device keeps your theme, view, sound setting and the secrets you've found, plus whether the opening and confetti have played in this tab. None of it is sent anywhere.",
  ],
} as const;
