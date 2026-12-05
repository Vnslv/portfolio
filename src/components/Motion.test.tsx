import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Motion } from './Motion';
import styles from './Motion.module.css';

describe('Motion: the startup box (MOTION-01, T14 ticket)', () => {
  // The startup box, without the poppable sky that follows it (PLAY-04).
  const all = renderToStaticMarkup(<Motion />);
  const html = all.slice(0, all.indexOf('</div>') + '</div>'.length);

  it('is one "Starting" line with its bar, hidden from assistive technology', () => {
    expect(html).toMatch(/^<div[^>]*aria-hidden="true"/);
    expect(html).toMatch(/^<div[^>]*data-boot=""/);
    // The whole markup, so the only text is "Starting" and nothing else is in the box.
    expect(html).toBe(
      `<div class="${styles.boot}" aria-hidden="true" data-boot="">Starting<span class="${styles.bar}"><span class="${styles.fill}"></span></span></div>`,
    );
  });

  it('is followed by the poppable sky, hidden from assistive technology', () => {
    expect(all.slice(html.length)).toMatch(/^<div[^>]*data-sky=""[^>]*aria-hidden="true"/);
  });

  it('adds no section, heading or control to the page', () => {
    // All of it, the sky included.
    expect(all).not.toMatch(/<(section|h[1-6]|a|button|input|dialog)[ >]/);
    expect(all).not.toContain('tabindex');
    expect(all).not.toContain('role=');
  });
});
