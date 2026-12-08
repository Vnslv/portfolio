// PRIV-01: the privacy note in the Links window. The owner's wording (approved 2026-12-05;
// paragraph 3 amended the same day to name the confetti flag, plan 03 Round 4). It must match
// what the live site sends (checked at the plan 03 gate) and what it keeps on the device.
export const privacy = {
  summary: 'Privacy',
  paragraphs: [
    'Visits are counted with Vercel Web Analytics: the page, the site you came from, and your browser, operating system, device type and country. It sets no cookies and keeps nothing that identifies you.',
    'If something breaks, Sentry gets an error report: the error, the page, and your browser and operating system. Your IP address is not stored.',
    "Your device keeps your theme, view, sound setting and the secrets you've found, plus whether the opening and confetti have played in this tab. None of it is sent anywhere.",
  ],
} as const;
