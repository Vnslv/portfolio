import { describe, expect, it } from 'vitest';
import { front, initial, place, reduce, shown, type WinState } from './windows';

// SITE-04 acceptance 2 (open, come to the front, move, minimize, maximize, close) and 3 (on load
// Intro is open, Awards after it), as a pure reducer.
const ids = ['welcome', 'awards', 'work', 'tools', 'links'];
const start = () => initial(ids);
const run = (state: WinState, ...actions: Parameters<typeof reduce>[1][]) =>
  actions.reduce(reduce, state);

describe('windows', () => {
  it('starts with every window closed and none in front', () => {
    const s = start();
    expect(ids.map((id) => shown(s, id))).toEqual([false, false, false, false, false]);
    expect(front(s)).toBeNull();
  });

  it('opening shows a window and brings it to the front; the last opened is in front', () => {
    const s = run(start(), { type: 'open', id: 'welcome' }, { type: 'open', id: 'awards' });
    expect(shown(s, 'welcome')).toBe(true);
    expect(shown(s, 'awards')).toBe(true);
    expect(front(s)).toBe('awards');
    expect(s.order).toEqual(['welcome', 'awards']);
  });

  it('focusing an open window brings it to the front; a closed one stays closed', () => {
    const s = run(
      start(),
      { type: 'open', id: 'welcome' },
      { type: 'open', id: 'awards' },
      { type: 'focus', id: 'welcome' },
      { type: 'focus', id: 'work' },
    );
    expect(front(s)).toBe('welcome');
    expect(s.order).toEqual(['awards', 'welcome']);
    expect(shown(s, 'work')).toBe(false);
  });

  it('minimizing hides a window, keeps it open, and the next one comes to the front', () => {
    const s = run(
      start(),
      { type: 'open', id: 'welcome' },
      { type: 'open', id: 'awards' },
      { type: 'minimize', id: 'awards' },
    );
    expect(shown(s, 'awards')).toBe(false);
    expect(s.wins['awards']).toMatchObject({ open: true, minimized: true });
    expect(front(s)).toBe('welcome');
    // Opening it again restores it in front.
    const back = reduce(s, { type: 'open', id: 'awards' });
    expect(shown(back, 'awards')).toBe(true);
    expect(front(back)).toBe('awards');
  });

  it('maximize toggles and brings to the front; closing forgets it', () => {
    let s = run(start(), { type: 'open', id: 'work' }, { type: 'open', id: 'tools' });
    s = reduce(s, { type: 'maximize', id: 'work' });
    expect(s.wins['work']?.maximized).toBe(true);
    expect(front(s)).toBe('work');
    s = reduce(s, { type: 'maximize', id: 'work' });
    expect(s.wins['work']?.maximized).toBe(false);
    s = run(s, { type: 'maximize', id: 'work' }, { type: 'close', id: 'work' });
    expect(s.wins['work']).toMatchObject({ open: false, minimized: false, maximized: false });
    expect(shown(s, 'work')).toBe(false);
    expect(front(s)).toBe('tools');
    expect(s.order).toEqual(['tools']);
  });

  it('moving keeps the title bar on the screen', () => {
    const view = { width: 1280, height: 800 };
    let s = run(
      start(),
      { type: 'open', id: 'work' },
      { type: 'move', id: 'work', x: 300, y: 50, view },
    );
    expect(s.wins['work']).toMatchObject({ x: 300, y: 50 });
    s = reduce(s, { type: 'move', id: 'work', x: -5000, y: -40, view });
    expect(s.wins['work']?.y).toBe(0);
    expect(s.wins['work'].x).toBeGreaterThanOrEqual(-s.wins['work'].w + 80);
    s = reduce(s, { type: 'move', id: 'work', x: 5000, y: 5000, view });
    expect(s.wins['work'].x).toBeLessThanOrEqual(1280 - 80);
    expect(s.wins['work'].y).toBeLessThanOrEqual(800 - 40);
  });

  // SITE-04 acceptance 6: Tidy windows (or a shake) minimizes every window but the one kept.
  it('tidy minimizes every shown window but the one kept, which comes to the front', () => {
    const s = run(
      start(),
      { type: 'open', id: 'welcome' },
      { type: 'open', id: 'awards' },
      { type: 'open', id: 'work' },
      { type: 'tidy', id: 'awards' },
    );
    expect(ids.filter((id) => shown(s, id))).toEqual(['awards']);
    expect(front(s)).toBe('awards');
    expect(s.wins['welcome']).toMatchObject({ open: true, minimized: true });
    expect(s.wins['work']).toMatchObject({ open: true, minimized: true });
  });

  it('reset closes everything, for a restart after shutting down', () => {
    const s = run(start(), { type: 'open', id: 'welcome' }, { type: 'reset', id: 'welcome' });
    expect(s).toEqual(start());
  });

  it('unknown ids change nothing', () => {
    const s = start();
    expect(reduce(s, { type: 'open', id: 'nope' })).toBe(s);
  });
});

// SITE-04 acceptance 2 and 7: after the screen shrinks, every window's title bar is back on
// screen, so it can be reached without dragging.
describe('fit', () => {
  const big = { width: 1280, height: 756 };
  const small = { width: 1000, height: 556 };
  it('moves and narrows open windows so each title bar is fully on screen', () => {
    const s = run(
      start(),
      { type: 'open', id: 'awards', at: { x: 700, y: 620, w: 560 } },
      { type: 'open', id: 'work', at: { x: 100, y: 40, w: 1200 } },
      { type: 'fit', id: 'awards', view: small },
    );
    // 8 px from the edge, as where windows open (place).
    expect(s.wins['awards']).toMatchObject({ x: 1000 - 560 - 8, y: 556 - 40, w: 560 });
    expect(s.wins['work']).toMatchObject({ x: 8, y: 40, w: 1000 - 16 });
  });

  it('leaves windows that already fit as they are', () => {
    const s = run(start(), { type: 'open', id: 'awards', at: { x: 240, y: 300, w: 560 } });
    expect(reduce(s, { type: 'fit', id: 'awards', view: big }).wins).toEqual(s.wins);
  });

  it('a window under the icons on a phone stays below them', () => {
    const s = run(
      start(),
      { type: 'open', id: 'welcome', at: { x: 0, y: 10, w: 400 } },
      { type: 'fit', id: 'welcome', view: { width: 390, height: 700, top: 120 } },
    );
    expect(s.wins['welcome']).toMatchObject({ x: 0, y: 120, w: 390 });
  });
});

describe('place', () => {
  it('on a wide screen: Intro after the icons, Awards below and to its right, overlapping', () => {
    const view = { width: 1280, height: 800 };
    const intro = place('welcome', 0, view);
    const awards = place('awards', 1, view);
    expect(intro.x).toBeGreaterThanOrEqual(110);
    expect(awards.x).toBeGreaterThan(intro.x);
    expect(awards.y).toBeGreaterThan(intro.y);
    expect(awards.x).toBeLessThan(intro.x + intro.w);
  });

  // Owner, polish round 1 (2026-12-23): Awards sits beside Intro, overlapping only its edge, so
  // the intro reads in full; on a wide screen the pair is centred on the desk.
  it('Awards overlaps no more than the edge of Intro, at every desktop width', () => {
    // From 900 px, where the desktop view opens (SITE-01); below 1208 px both windows narrow.
    for (const width of [900, 1000, 1024, 1100, 1207, 1279, 1280, 1440, 1920, 2560]) {
      const intro = place('welcome', 0, { width, height: 900 });
      const awards = place('awards', 1, { width, height: 900 });
      expect(intro.x + intro.w - awards.x).toBeLessThanOrEqual(40);
    }
  });

  it('on a wide screen the opening pair is centred on the desk', () => {
    for (const width of [1920, 2560]) {
      const intro = place('welcome', 0, { width, height: 1080 });
      const awards = place('awards', 1, { width, height: 1080 });
      const middle = (intro.x + awards.x + awards.w) / 2;
      expect(Math.abs(middle - width / 2)).toBeLessThanOrEqual(1);
    }
  });

  it('every window fits across the screen', () => {
    for (const width of [640, 900, 1280]) {
      ids.forEach((id, i) => {
        const p = place(id, i, { width, height: 700 });
        expect(p.x).toBeGreaterThanOrEqual(0);
        expect(p.x + p.w).toBeLessThanOrEqual(width);
      });
    }
  });

  it('on a phone every window is full width (SITE-04 acceptance 9)', () => {
    ids.forEach((id, i) => {
      expect(place(id, i, { width: 390, height: 800 })).toMatchObject({ x: 0, w: 390 });
    });
  });
});
