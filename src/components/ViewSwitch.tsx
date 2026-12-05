'use client';

import { useEffect, useState, useSyncExternalStore, type ComponentType } from 'react';
import { currentView, setView, subscribeView, switchLabel, type View } from '../lib/view';
import styles from './ViewSwitch.module.css';

const useView = () => useSyncExternalStore<View | null>(subscribeView, currentView, () => null);

// SITE-01: switches between the page view and the desktop view, both ways; the choice is kept on
// the device (src/lib/view.ts). Like the sound toggle, the slot is sized by invisible copies of
// both labels, so it never changes size when the button mounts or the view changes; without
// JavaScript there is no other view, so only the invisible copies are there. In the taskbar it
// shows from 1000 px only, where the bar has room (owner, 2026-12-04).
export function ViewSwitch({ inBar = false }: { inBar?: boolean }) {
  const view = useView();
  return (
    <span className={inBar ? `${styles.slot} ${styles.bar}` : styles.slot} data-view-slot="">
      <span className={`button ${styles.ghost}`} aria-hidden="true">
        {switchLabel('page')}
      </span>
      <span className={`button ${styles.ghost}`} aria-hidden="true">
        {switchLabel('desktop')}
      </span>
      {view !== null && (
        <button
          type="button"
          className="button"
          onClick={() => setView(view === 'page' ? 'desktop' : 'page')}
        >
          {switchLabel(view)}
        </button>
      )}
    </span>
  );
}

// ADR 0002: the desktop layer is a separate chunk, requested only while the view is desktop. If
// it fails to load, it is logged and the page view stays: nothing is hidden without it.
export function DesktopLayer() {
  const view = useView();
  const [Desktop, setDesktop] = useState<ComponentType | null>(null);

  useEffect(() => {
    if (view !== 'desktop' || Desktop) return;
    import('./desktop/Desktop')
      .then((module) => setDesktop(() => module.Desktop))
      .catch((error: unknown) => {
        console.warn(
          `view: the desktop view failed to load, so the page view stays (${error instanceof Error ? error.message : 'unknown error'})`,
        );
      });
  }, [view, Desktop]);

  return view === 'desktop' && Desktop ? <Desktop /> : null;
}
