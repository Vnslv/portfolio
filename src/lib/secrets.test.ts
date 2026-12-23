import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import {
  SECRETS_KEY,
  SECRET_IDS,
  createSecrets,
  parseFound,
  secretsListOpen,
  setSecretsListOpen,
  subscribeSecretsList,
} from './secrets';

// PLAY-02: eight secrets, kept on the device until cleared or reset, sent nowhere.
const BLOCKED_MESSAGE =
  'secrets: device storage is blocked, so found secrets last for this page load only';

let warn: MockInstance<typeof console.warn>;

beforeEach(() => {
  warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
});

afterEach(() => {
  warn.mockRestore();
});

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
    removeItem: (key: string) => void data.delete(key),
  };
}

const blockedStorage = {
  getItem: (): string | null => {
    throw new Error('blocked');
  },
  setItem: (): void => {
    throw new Error('blocked');
  },
  removeItem: (): void => {
    throw new Error('blocked');
  },
};

describe('the eight secrets', () => {
  it('are the eight of PLAY-02, each once', () => {
    expect(SECRET_IDS).toHaveLength(8);
    expect(new Set(SECRET_IDS).size).toBe(8);
  });
});

describe('parseFound', () => {
  it('keeps only known ids, once each, and ignores anything unreadable', () => {
    expect(parseFound(null)).toEqual([]);
    expect(parseFound('not json')).toEqual([]);
    expect(parseFound('{"a":1}')).toEqual([]);
    expect(parseFound('["terminal","nope","terminal",3,"photo"]')).toEqual(['terminal', 'photo']);
  });
});

describe('createSecrets', () => {
  it('starts with none found on a first visit', () => {
    const secrets = createSecrets({ storage: () => memoryStorage() });
    expect(secrets.found()).toEqual([]);
    expect(warn).not.toHaveBeenCalled();
  });

  it('unlock is idempotent, counts to 8, and tells subscribers only of new finds', () => {
    const secrets = createSecrets({ storage: () => memoryStorage() });
    const listener = vi.fn();
    secrets.subscribe(listener);
    expect(secrets.unlock('terminal')).toBe(true);
    expect(secrets.unlock('terminal')).toBe(false);
    expect(secrets.found()).toEqual(['terminal']);
    expect(listener).toHaveBeenCalledTimes(1);
    for (const id of SECRET_IDS) secrets.unlock(id);
    expect(secrets.found()).toHaveLength(8);
    expect(listener).toHaveBeenCalledTimes(8);
  });

  it('keeps found secrets on the device for a later visit, and reset clears them', () => {
    const storage = memoryStorage();
    const secrets = createSecrets({ storage: () => storage });
    secrets.unlock('photo');
    secrets.unlock('sudo');
    expect(JSON.parse(storage.data.get(SECRETS_KEY) ?? '[]')).toEqual(['photo', 'sudo']);
    expect(createSecrets({ storage: () => storage }).found()).toEqual(['photo', 'sudo']);

    const listener = vi.fn();
    secrets.subscribe(listener);
    secrets.reset();
    expect(secrets.found()).toEqual([]);
    expect(storage.data.has(SECRETS_KEY)).toBe(false);
    expect(listener).toHaveBeenCalledTimes(1);
    expect(createSecrets({ storage: () => storage }).found()).toEqual([]);
  });

  it('a stored list the visitor edited by hand is read safely', () => {
    const storage = memoryStorage({ [SECRETS_KEY]: '["trophies","made-up"]' });
    expect(createSecrets({ storage: () => storage }).found()).toEqual(['trophies']);
  });

  it('with storage blocked: counts for this page load only and logs one warning', () => {
    const secrets = createSecrets({ storage: () => blockedStorage });
    expect(secrets.found()).toEqual([]);
    expect(secrets.unlock('name')).toBe(true);
    expect(secrets.unlock('clouds')).toBe(true);
    expect(secrets.found()).toEqual(['name', 'clouds']);
    secrets.reset();
    expect(secrets.found()).toEqual([]);
    expect(warn.mock.calls).toEqual([[BLOCKED_MESSAGE]]);
    // A new page load starts again from none.
    expect(createSecrets({ storage: () => blockedStorage }).found()).toEqual([]);
  });

  it('with no storage at all: still counts for this page load', () => {
    const secrets = createSecrets({ storage: () => null });
    secrets.unlock('terminal');
    expect(secrets.found()).toEqual(['terminal']);
  });

  it('found() returns the same list until something changes (stable for React)', () => {
    const secrets = createSecrets({ storage: () => memoryStorage() });
    expect(secrets.found()).toBe(secrets.found());
    secrets.unlock('terminal');
    const once = secrets.found();
    secrets.unlock('terminal');
    expect(secrets.found()).toBe(once);
  });
});

// PLAY-02, SITE-04: the page's tracker and the desktop tray's count open the same list.
describe('the secrets list', () => {
  afterEach(() => setSecretsListOpen(false));

  it('starts closed; opening and closing tell subscribers once per change', () => {
    const heard = vi.fn();
    const stop = subscribeSecretsList(heard);
    expect(secretsListOpen()).toBe(false);
    setSecretsListOpen(true);
    setSecretsListOpen(true);
    expect(secretsListOpen()).toBe(true);
    setSecretsListOpen(false);
    expect(heard).toHaveBeenCalledTimes(2);
    stop();
    setSecretsListOpen(true);
    expect(heard).toHaveBeenCalledTimes(2);
  });
});
