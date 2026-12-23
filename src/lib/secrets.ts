// PLAY-02: which secrets the visitor has found, kept on the device until cleared or reset, and
// sent nowhere.
import { secrets } from '../content/secrets';

export type SecretId = (typeof secrets)[number]['id'];

export const SECRETS_KEY = 'secrets';
export const SECRET_IDS: readonly SecretId[] = secrets.map((s) => s.id);

// Later tickets' triggers (the terminal, the photo, the trophies, the desktop) find a secret by
// dispatching this event on window with the secret's id as its detail.
export const SECRET_EVENT = 'vonn:secret';

// How a trigger finds a secret: the Secrets component hears it, keeps it and shows the toast.
export function findSecret(id: SecretId): void {
  window.dispatchEvent(new CustomEvent(SECRET_EVENT, { detail: id }));
}

const BLOCKED_MESSAGE =
  'secrets: device storage is blocked, so found secrets last for this page load only';

type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export function isSecretId(value: unknown): value is SecretId {
  return typeof value === 'string' && (SECRET_IDS as readonly string[]).includes(value);
}

// Reads the stored list safely: unknown or repeated entries, or anything unreadable, are dropped.
export function parseFound(stored: string | null): SecretId[] {
  if (!stored) return [];
  let list: unknown;
  try {
    list = JSON.parse(stored);
  } catch {
    // A list edited by hand into something unreadable counts as none found.
    return [];
  }
  if (!Array.isArray(list)) return [];
  return SECRET_IDS.filter((id) => list.includes(id)).sort(
    (a, b) => list.indexOf(a) - list.indexOf(b),
  );
}

export function createSecrets(env: { storage: () => StorageLike | null }) {
  let found: readonly SecretId[] | null = null;
  let warned = false;
  const listeners = new Set<() => void>();

  // Every storage failure is the same one to the visitor, so it is logged once per page load.
  function blocked() {
    if (!warned) console.warn(BLOCKED_MESSAGE);
    warned = true;
  }

  function list(): readonly SecretId[] {
    if (found === null) {
      try {
        found = parseFound(env.storage()?.getItem(SECRETS_KEY) ?? null);
      } catch {
        blocked();
        found = [];
      }
    }
    return found;
  }

  function save(next: readonly SecretId[]) {
    found = next;
    try {
      const storage = env.storage();
      if (next.length) storage?.setItem(SECRETS_KEY, JSON.stringify(next));
      else storage?.removeItem(SECRETS_KEY);
    } catch {
      blocked();
    }
    listeners.forEach((listener) => listener());
  }

  // True only when the secret was not found before.
  function unlock(id: SecretId): boolean {
    const now = list();
    if (now.includes(id)) return false;
    save([...now, id]);
    return true;
  }

  function reset(): void {
    save([]);
  }

  function subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  return { found: list, unlock, reset, subscribe };
}

// The site's one instance. Nothing touches storage until it is first used in the browser.
const site = createSecrets({
  storage: () => {
    try {
      return window.localStorage;
    } catch {
      // Expected when storage is blocked: the reads and writes above log it.
      return {
        getItem: () => {
          throw new Error('blocked');
        },
        setItem: () => {
          throw new Error('blocked');
        },
        removeItem: () => {
          throw new Error('blocked');
        },
      };
    }
  },
});

// Whether the secrets list is open. The page's tracker and the desktop tray's count both open it
// (PLAY-02, SITE-04), so the state lives here rather than in either component.
let listOpen = false;
const listListeners = new Set<() => void>();

export function secretsListOpen(): boolean {
  return listOpen;
}

export function setSecretsListOpen(open: boolean): void {
  if (open === listOpen) return;
  listOpen = open;
  listListeners.forEach((listener) => listener());
}

export function subscribeSecretsList(listener: () => void): () => void {
  listListeners.add(listener);
  return () => listListeners.delete(listener);
}

export const foundSecrets = site.found;
export const unlockSecret = site.unlock;
export const resetSecrets = site.reset;
export const subscribeSecrets = site.subscribe;
