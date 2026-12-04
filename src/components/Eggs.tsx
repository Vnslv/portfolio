'use client';

import { useEffect, useRef, useState } from 'react';
import { findSecret } from '../lib/secrets';
import { playSound } from '../lib/sound';
import { screenConfetti } from './Motion';
import styles from './Eggs.module.css';

// Where the poppable pieces sit in one sky tile: across, as a share of the tile, and down, in vh.
// The tile repeats so the pieces drift with the sky without a jump (MOTION-02).
const SPOTS = [
  [0.06, 18],
  [0.11, 58],
  [0.39, 44],
  [0.67, 8],
  [0.88, 30],
  [0.94, 76],
] as const;
const TILES = 6;
const POPS = 3;
const BACK_MS = 4000;
const WORD = 'vonn';

// A click on text, a control, a window or the bar is never a pop.
const PAGE =
  'section, footer, nav, a, button, input, textarea, select, label, summary, [role="dialog"]';

const typing = (el: EventTarget | null) =>
  el instanceof HTMLElement && (el.isContentEditable || el.matches('input, textarea, select'));

// PLAY-04 on the page: clouds by day and stars by night can be popped; typing "vonn" outside a
// text field throws confetti. The pieces are decoration behind the page, hidden from assistive
// technology: they show only where no window, text or control is, and a click reaches them only
// there. Popping 3 finds "Cloud popper", "vonn" finds "Name dropper" (PLAY-02).
export function Eggs() {
  const [popped, setPopped] = useState<ReadonlySet<number>>(() => new Set());
  const pops = useRef(0);

  useEffect(() => {
    const timers: number[] = [];

    function onClick(event: MouseEvent) {
      if (event.target instanceof Element && event.target.closest(PAGE)) return;
      const piece = document
        .elementsFromPoint(event.clientX, event.clientY)
        .find(
          (el): el is HTMLElement =>
            el instanceof HTMLElement && 'skyPiece' in el.dataset && !('popped' in el.dataset),
        );
      if (!piece) return;
      const index = Number(piece.dataset['skyPiece']);
      setPopped((now) => new Set(now).add(index));
      playSound('click');
      pops.current += 1;
      if (pops.current === POPS) findSecret('clouds');
      timers.push(
        window.setTimeout(
          () =>
            setPopped((now) => {
              const next = new Set(now);
              next.delete(index);
              return next;
            }),
          BACK_MS,
        ),
      );
    }

    let typed = '';
    function onKey(event: KeyboardEvent) {
      if (typing(event.target) || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key.length !== 1) return;
      typed = (typed + event.key.toLowerCase()).slice(-WORD.length);
      if (typed !== WORD) return;
      typed = '';
      screenConfetti();
      findSecret('name');
    }

    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      document.removeEventListener('click', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  return (
    <div className={styles.sky} data-sky="" aria-hidden="true">
      {Array.from({ length: TILES }, (_, tile) =>
        SPOTS.map(([across, down], i) => {
          const index = tile * SPOTS.length + i;
          return (
            <i
              key={index}
              className={styles.piece}
              data-sky-piece={index}
              data-popped={popped.has(index) ? '' : undefined}
              style={{ left: `calc(var(--tile) * ${tile + across})`, top: `${down}vh` }}
            />
          );
        }),
      )}
    </div>
  );
}
