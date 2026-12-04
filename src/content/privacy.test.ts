import { describe, expect, it } from 'vitest';
import { privacy } from './privacy';

// PRIV-01: the owner's wording (approved 2026-12-05, paragraph 3 amended the same day; plan 03
// ticket 03), copied exactly.
describe('privacy content', () => {
  it('is the approved wording', () => {
    expect(privacy).toEqual({
      summary: 'Privacy',
      paragraphs: [
        'Visits are counted with Vercel Web Analytics: the page, the site you came from, and your browser, operating system, device type and country. It sets no cookies and keeps nothing that identifies you.',
        'If something breaks, Sentry gets an error report: the error, the page, and your browser and operating system. Your IP address is not stored.',
        "Your device keeps your theme, view, sound setting and the secrets you've found, plus whether the opening and confetti have played in this tab. None of it is sent anywhere.",
      ],
    });
  });
});
