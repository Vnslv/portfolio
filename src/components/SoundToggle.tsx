'use client';

import { useSyncExternalStore } from 'react';
import { playSound, setSoundEnabled, soundEnabled, subscribeSound } from '../lib/sound';
import styles from './SoundToggle.module.css';

// PLAY-03: off until the visitor turns it on. The slot is always rendered and sized by invisible
// copies of the label in both weights, so it never changes size when the button mounts or is
// pressed. Without JavaScript sound cannot play, so only the invisible copies are there.
export function SoundToggle() {
  const on = useSyncExternalStore<boolean | null>(subscribeSound, soundEnabled, () => null);

  function onClick() {
    if (on === null) return;
    setSoundEnabled(!on);
    if (!on) playSound('chime');
  }

  return (
    <span className={styles.slot} data-sound-slot="">
      <span className={`button ${styles.ghost}`} aria-hidden="true">
        Sound
      </span>
      <span className={`button ${styles.ghost} ${styles.bold}`} aria-hidden="true">
        Sound
      </span>
      {on !== null && (
        <button type="button" className="button" aria-pressed={on} onClick={onClick}>
          Sound
        </button>
      )}
    </span>
  );
}
