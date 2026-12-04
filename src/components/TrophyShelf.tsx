'use client';

import { useEffect, useRef, useState, useSyncExternalStore, type MouseEvent } from 'react';
import type { Award } from '../content/types';
import { awardId } from '../lib/awards';
import { findSecret } from '../lib/secrets';
import { playSound } from '../lib/sound';
import { Trophy } from './Icon';
import { confettiBurst } from './Motion';
import styles from './TrophyShelf.module.css';

const HOP_MS = 400;
const never = () => () => undefined;

// AWARD-04: a trophy for each award on a shelf. A trophy names its placement and hackathon in
// text; pressing it hops it, plays confetti and highlights its award. The facts are all in the
// list below without any press. Clicking every trophy finds "Trophy hunter" (PLAY-02).
export function TrophyShelf({
  awards,
  chosen,
  onChoose,
}: {
  awards: readonly Award[];
  chosen: string | null;
  onChoose: (id: string) => void;
}) {
  const ready = useSyncExternalStore(
    never,
    () => true,
    () => false,
  );
  const [hopping, setHopping] = useState<string | null>(null);
  const pressed = useRef(new Set<string>());

  useEffect(() => {
    if (!hopping) return;
    const timer = window.setTimeout(() => setHopping(null), HOP_MS);
    return () => window.clearTimeout(timer);
  }, [hopping]);

  function press(id: string, event: MouseEvent<HTMLButtonElement>) {
    onChoose(id);
    setHopping(id);
    const host = event.currentTarget.closest('section');
    if (host) confettiBurst(host);
    const before = pressed.current.size;
    pressed.current.add(id);
    // The secret's own toast plays the fanfare when it is found.
    if (pressed.current.size === awards.length && before < awards.length) findSecret('trophies');
    else playSound('fanfare');
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.shelf} data-shelf="">
        {awards.map((award) => {
          const id = awardId(award);
          const kind = award.placement === 'Champion' ? 'cup' : 'medal';
          return (
            <button
              key={id}
              type="button"
              className={styles.trophy}
              data-trophy={kind}
              data-hop={hopping === id ? '' : undefined}
              aria-pressed={chosen === id}
              disabled={!ready}
              onClick={(event) => press(id, event)}
            >
              <Trophy kind={kind} />
              <b className={styles.place}>{award.placement}</b>{' '}
              <span className={styles.event}>{award.hackathon}</span>
            </button>
          );
        })}
      </div>
      <div className={styles.plank} data-plank="" aria-hidden="true" />
    </div>
  );
}
