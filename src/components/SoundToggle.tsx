'use client';

import { useSyncExternalStore } from 'react';
import { playSound, setSoundEnabled, soundEnabled, subscribeSound } from '../lib/sound';
import styles from './SoundToggle.module.css';

// PLAY-03: off until the visitor turns it on. Like the theme toggle's, the button's name says the
// state it switches to: 'Sound on' while off, 'Sound off' while on, with no pressed state to
// contradict it. Its visible text stays 'Sound', which the name contains (WCAG 2.5.3), because the
// longer labels do not fit the phone taskbar; it looks pressed in while on (owner, plan 02 review).
// The slot is always rendered and sized by invisible copies of the text in both weights, so it
// never changes size when the button mounts or is pressed. Without JavaScript sound cannot play,
// so only the invisible copies are there.
export function soundLabel(on: boolean): 'Sound on' | 'Sound off' {
  return on ? 'Sound off' : 'Sound on';
}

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
        <button
          type="button"
          className="button"
          aria-label={soundLabel(on)}
          data-on={on ? '' : undefined}
          onClick={onClick}
        >
          Sound
        </button>
      )}
    </span>
  );
}
