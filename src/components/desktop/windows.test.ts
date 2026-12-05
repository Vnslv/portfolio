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
