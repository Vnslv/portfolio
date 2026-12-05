import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import { SOUND_KEY, TUNES, createSound, resolveSound, type AudioLike } from './sound';

// PLAY-03: off on the first visit, a remembered visitor choice, sounds made in the browser.
const BLOCKED_MESSAGE =
  'sound: device storage is blocked, so the choice lasts for this page view only';
const NOT_SAVED_MESSAGE = 'sound: could not save the choice, so it lasts for this page view only';
const NO_AUDIO_MESSAGE = 'sound: this browser blocks audio, so the site stays silent';
const PLAY_FAILED_MESSAGE = 'sound: a sound could not play';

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
  };
}

const blockedStorage = {
  getItem: (): string | null => {
    throw new Error('blocked');
  },
  setItem: (): void => {
    throw new Error('blocked');
  },
};

type Started = { type: string; frequency: number; start: number; stop: number };

// A stand-in for the browser's audio context that records each note it is asked to play.
function fakeAudio(currentTime = 10) {
  const started: Started[] = [];
  const param = () => ({
    value: 0,
    setValueAtTime: () => undefined,
    exponentialRampToValueAtTime: () => undefined,
  });
  const audio: AudioLike = {
    currentTime,
    destination: {},
    createOscillator() {
      const note = { type: 'sine', frequency: param(), start: 0, stop: 0 };
      return {
        get type() {
          return note.type;
        },
        set type(value: string) {
          note.type = value;
        },
        frequency: note.frequency,
        connect: () => undefined,
        start(time: number) {
          started.push({ type: note.type, frequency: note.frequency.value, start: time, stop: 0 });
        },
        stop(time: number) {
          const last = started[started.length - 1];
          if (last) last.stop = time;
        },
      };
    },
    createGain: () => ({ gain: param(), connect: () => undefined }),
  };
  return { audio, started };
}

describe('resolveSound', () => {
  it('is on only for a stored "on"', () => {
    expect(resolveSound(null)).toBe(false);
    expect(resolveSound('off')).toBe(false);
    expect(resolveSound('true')).toBe(false);
    expect(resolveSound('on')).toBe(true);
  });
});

describe('createSound', () => {
  it('is off on the first visit and plays nothing, without touching audio', () => {
    const audio = vi.fn(() => fakeAudio().audio);
    const sound = createSound({ storage: () => memoryStorage(), audio });
    expect(sound.enabled()).toBe(false);
    expect(sound.play('chime')).toBe(false);
    expect(audio).not.toHaveBeenCalled();
    expect(warn).not.toHaveBeenCalled();
  });

  it('remembers the choice on the device and tells subscribers', () => {
    const storage = memoryStorage();
    const sound = createSound({ storage: () => storage, audio: () => null });
    const listener = vi.fn();
    const unsubscribe = sound.subscribe(listener);
    sound.setEnabled(true);
    expect(storage.data.get(SOUND_KEY)).toBe('on');
    expect(sound.enabled()).toBe(true);
    expect(listener).toHaveBeenCalledTimes(1);
    unsubscribe();
    sound.setEnabled(false);
    expect(storage.data.get(SOUND_KEY)).toBe('off');
    expect(listener).toHaveBeenCalledTimes(1);
    // A later visit reads the saved choice.
    storage.data.set(SOUND_KEY, 'on');
    expect(createSound({ storage: () => storage, audio: () => null }).enabled()).toBe(true);
  });

  it('with storage blocked: off, switches for this page view only, warns', () => {
    const sound = createSound({ storage: () => blockedStorage, audio: () => null });
    expect(sound.enabled()).toBe(false);
    expect(warn.mock.calls).toEqual([[BLOCKED_MESSAGE]]);
    sound.setEnabled(true);
    expect(sound.enabled()).toBe(true);
    expect(warn.mock.calls).toEqual([[BLOCKED_MESSAGE], [NOT_SAVED_MESSAGE]]);
  });

  it('with no storage at all (the property itself blocked): off, and switching still works', () => {
    const sound = createSound({ storage: () => null, audio: () => null });
    expect(sound.enabled()).toBe(false);
    sound.setEnabled(true);
    expect(sound.enabled()).toBe(true);
  });

  it('plays every note of a sound as a square wave once switched on', () => {
    const { audio, started } = fakeAudio(10);
    const sound = createSound({
      storage: () => memoryStorage({ [SOUND_KEY]: 'on' }),
      audio: () => audio,
    });
    expect(sound.play('chime')).toBe(true);
    expect(started.map((n) => n.frequency)).toEqual(TUNES.chime.map(([frequency]) => frequency));
    expect(started.every((n) => n.type === 'square')).toBe(true);
    TUNES.chime.forEach(([, start, length], i) => {
      expect(started[i]?.start).toBeCloseTo(10 + start);
      expect(started[i]?.stop).toBeGreaterThan(10 + start + length);
    });
  });

  it('every sound the site uses has notes', () => {
    for (const name of ['click', 'open', 'type', 'fanfare', 'chime'] as const) {
      expect(TUNES[name].length).toBeGreaterThan(0);
    }
  });

  it('without audio: stays silent, warns once, never throws', () => {
    const sound = createSound({
      storage: () => memoryStorage({ [SOUND_KEY]: 'on' }),
      audio: () => null,
    });
    expect(sound.play('click')).toBe(false);
    expect(sound.play('click')).toBe(false);
    expect(warn.mock.calls).toEqual([[NO_AUDIO_MESSAGE]]);
  });

  it('when creating audio throws: the same as no audio', () => {
    const sound = createSound({
      storage: () => memoryStorage({ [SOUND_KEY]: 'on' }),
      audio: () => {
        throw new Error('not allowed');
      },
    });
    expect(sound.play('open')).toBe(false);
    expect(warn.mock.calls).toEqual([[NO_AUDIO_MESSAGE]]);
  });

  it('when a note fails to play: warns and carries on', () => {
    const { audio } = fakeAudio();
    const broken: AudioLike = {
      ...audio,
      createOscillator: () => {
        throw new Error('closed');
      },
    };
    const sound = createSound({
      storage: () => memoryStorage({ [SOUND_KEY]: 'on' }),
      audio: () => broken,
    });
    expect(sound.play('fanfare')).toBe(false);
    expect(warn.mock.calls).toEqual([[PLAY_FAILED_MESSAGE]]);
  });
});
