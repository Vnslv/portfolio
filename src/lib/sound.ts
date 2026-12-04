// PLAY-03: short retro sounds, off until the visitor turns them on, made in the browser with no
// audio files (NFR-09: no new dependency).

export type SoundName = 'click' | 'open' | 'type' | 'fanfare' | 'chime';

export const SOUND_KEY = 'sound';

// Each note: frequency in Hz, start and length in seconds from the moment it is played.
type Note = readonly [frequency: number, start: number, length: number];

export const TUNES: Record<SoundName, readonly Note[]> = {
  click: [[1200, 0, 0.03]],
  open: [
    [660, 0, 0.05],
    [990, 0.05, 0.06],
  ],
  type: [[1900, 0, 0.012]],
  fanfare: [
    [784, 0, 0.12],
    [784, 0.1, 0.12],
    [784, 0.2, 0.12],
    [1047, 0.3, 0.12],
    [988, 0.4, 0.12],
    [1047, 0.5, 0.2],
  ],
  chime: [
    [523, 0, 0.14],
    [659, 0.09, 0.14],
    [784, 0.18, 0.14],
    [1047, 0.27, 0.2],
  ],
};

const VOLUME = 0.035;
const BLOCKED_MESSAGE =
  'sound: device storage is blocked, so the choice lasts for this page view only';
const NOT_SAVED_MESSAGE = 'sound: could not save the choice, so it lasts for this page view only';
const NO_AUDIO_MESSAGE = 'sound: this browser blocks audio, so the site stays silent';
const PLAY_FAILED_MESSAGE = 'sound: a sound could not play';

type Param = {
  value: number;
  setValueAtTime(value: number, time: number): unknown;
  exponentialRampToValueAtTime(value: number, time: number): unknown;
};
type Connectable = { connect(destination: never): unknown };
type Oscillator = Connectable & {
  type: string;
  frequency: Param;
  start(time: number): void;
  stop(time: number): void;
};
type Gain = Connectable & { gain: Param };

// The part of the browser's AudioContext the site uses.
export type AudioLike = {
  currentTime: number;
  destination: unknown;
  createOscillator(): Oscillator;
  createGain(): Gain;
  resume?: () => Promise<void>;
};

type StorageLike = Pick<Storage, 'getItem' | 'setItem'>;

export type SoundEnv = {
  storage: () => StorageLike | null;
  audio: () => AudioLike | null;
};

export function resolveSound(stored: string | null): boolean {
  return stored === 'on';
}

export function createSound(env: SoundEnv) {
  let on: boolean | null = null;
  let context: AudioLike | null | undefined;
  const listeners = new Set<() => void>();

  function enabled(): boolean {
    if (on === null) {
      try {
        on = resolveSound(env.storage()?.getItem(SOUND_KEY) ?? null);
      } catch {
        // Expected when storage is blocked: logged, and sound stays off unless switched on.
        console.warn(BLOCKED_MESSAGE);
        on = false;
      }
    }
    return on;
  }

  function setEnabled(next: boolean): void {
    on = next;
    try {
      env.storage()?.setItem(SOUND_KEY, next ? 'on' : 'off');
    } catch {
      // Expected when storage is blocked: logged, and the choice lasts for this page view.
      console.warn(NOT_SAVED_MESSAGE);
    }
    listeners.forEach((listener) => listener());
  }

  function subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  function audio(): AudioLike | null {
    if (context === undefined) {
      try {
        context = env.audio();
      } catch {
        context = null;
      }
      // Logged once; the site stays silent and works.
      if (!context) console.warn(NO_AUDIO_MESSAGE);
    }
    return context;
  }

  function play(name: SoundName): boolean {
    if (!enabled()) return false;
    const ctx = audio();
    if (!ctx) return false;
    try {
      void ctx.resume?.().catch(() => console.warn(PLAY_FAILED_MESSAGE));
      for (const [frequency, start, length] of TUNES[name]) {
        const oscillator = ctx.createOscillator();
        const gain = ctx.createGain();
        oscillator.type = 'square';
        oscillator.frequency.value = frequency;
        oscillator.connect(gain as never);
        gain.connect(ctx.destination as never);
        const at = ctx.currentTime + start;
        gain.gain.setValueAtTime(VOLUME, at);
        gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
        oscillator.start(at);
        oscillator.stop(at + length + 0.02);
      }
      return true;
    } catch {
      // A closed or failing audio context: logged, and the site carries on silently.
      console.warn(PLAY_FAILED_MESSAGE);
      return false;
    }
  }

  return { enabled, setEnabled, subscribe, play };
}

// The site's one instance. Nothing touches storage or audio until it is first used in the browser.
const site = createSound({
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
      };
    }
  },
  audio: () => (typeof window.AudioContext === 'function' ? new window.AudioContext() : null),
});

export const soundEnabled = site.enabled;
export const setSoundEnabled = site.setEnabled;
export const subscribeSound = site.subscribe;
export const playSound = site.play;
