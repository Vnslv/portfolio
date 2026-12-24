import { describe, expect, it } from 'vitest';
import { privacy } from './privacy';

// PRIV-01: the owner's wording (approved 2026-12-05, paragraph 3 amended the same day; plan 03
// ticket 03), copied exactly. At launch analytics and Sentry are off, so the note claims neither
// (owner, plan 03 Round 8, 2026-12-25).
describe('privacy content', () => {
  it('is the wording at launch', () => {
    expect(privacy).toEqual({
      summary: 'Privacy',
      paragraphs: [
        "This site doesn't count visits or send error reports, and it sets no cookies. Your browser talks only to the site itself.",
        "Your device keeps your theme, view, sound setting and the secrets you've found, plus whether the opening and confetti have played in this tab. None of it is sent anywhere.",
      ],
    });
  });
});
