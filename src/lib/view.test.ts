import { runInNewContext } from 'node:vm';
import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import {
  DESKTOP_MIN,
  VIEW_KEY,
  isView,
  viewName,
  resolveView,
  storeView,
  switchLabel,
  viewInitScript,
} from './view';

// SITE-01 acceptance 3 to 5: the width picks the view unless the visitor chose one, which is kept
// on the device only.
const BLOCKED_MESSAGE = 'view: device storage is blocked, so the view follows the screen width';
const NOT_SAVED_MESSAGE = 'view: could not save the choice, so it lasts for this page view only';

let warn: MockInstance<typeof console.warn>;
beforeEach(() => {
  warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
});
afterEach(() => {
  warn.mockRestore();
});

const memory = (value?: string) => {
  const data = new Map(value ? [[VIEW_KEY, value]] : []);
  return {
    data,
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
  };
};
const blocked = {
  getItem: (): string | null => {
    throw new Error('blocked');
  },
  setItem: (): void => {
    throw new Error('blocked');
  },
};

describe('resolveView', () => {
  it('below 900 px is the page view; 900 px or wider is the desktop view', () => {
    expect(DESKTOP_MIN).toBe(900);
    expect(resolveView(null, 320)).toBe('page');
    expect(resolveView(null, 899)).toBe('page');
    expect(resolveView(null, 900)).toBe('desktop');
    expect(resolveView(null, 1920)).toBe('desktop');
  });

  it('a saved choice wins over the width; anything else is ignored', () => {
    expect(resolveView('desktop', 390)).toBe('desktop');
    expect(resolveView('page', 1280)).toBe('page');
    expect(resolveView('window', 1280)).toBe('desktop');
    expect(isView('page')).toBe(true);
    expect(isView('Page')).toBe(false);
  });
});

describe('switchLabel', () => {
  it('names the other view: the owner-approved button wording', () => {
    expect(switchLabel('page')).toBe('Try the desktop');
    expect(switchLabel('desktop')).toBe('View as page');
  });
});

describe('viewName', () => {
  it('names a view: the terminal answer for desktop and page (owner wording)', () => {
    expect(viewName('desktop')).toBe('Desktop view');
    expect(viewName('page')).toBe('Page view');
  });
});

describe('storeView', () => {
  it('saves the choice on the device', () => {
    const storage = memory();
    expect(storeView(storage, 'desktop')).toBe(true);
    expect(storage.data.get(VIEW_KEY)).toBe('desktop');
  });

  it('with storage blocked: not saved, says so once, never throws', () => {
    expect(storeView(blocked, 'page')).toBe(false);
    expect(storeView(null, 'page')).toBe(false);
    expect(warn.mock.calls).toEqual([[NOT_SAVED_MESSAGE]]);
  });
});

describe('viewInitScript', () => {
  const scriptWarn = vi.fn();
  beforeEach(() => scriptWarn.mockClear());

  function run(storage: unknown, width: number) {
    const root = { dataset: {} as Record<string, string> };
    runInNewContext(viewInitScript, {
      localStorage: storage,
      innerWidth: width,
      document: { documentElement: root },
      console: { warn: scriptWarn },
    });
    return root.dataset['view'];
  }

  it('sets data-view before first paint: the saved choice, else the width', () => {
    expect(run(memory(), 390)).toBe('page');
    expect(run(memory(), 1280)).toBe('desktop');
    expect(run(memory('page'), 1280)).toBe('page');
    expect(run(memory('desktop'), 390)).toBe('desktop');
    expect(run(memory('nonsense'), 899)).toBe('page');
    expect(scriptWarn).not.toHaveBeenCalled();
  });

  it('with storage blocked: follows the width and warns once', () => {
    expect(run(blocked, 1280)).toBe('desktop');
    expect(scriptWarn).toHaveBeenCalledExactlyOnceWith(BLOCKED_MESSAGE);
  });
});
