'use client';

import { useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent } from 'react';
import { profile } from '../content/profile';
import { secrets, secretsWording as w } from '../content/secrets';
import {
  SECRET_EVENT,
  SECRET_IDS,
  foundSecrets,
  isSecretId,
  resetSecrets,
  secretsListOpen,
  setSecretsListOpen,
  subscribeSecrets,
  subscribeSecretsList,
  unlockSecret,
  type SecretId,
} from '../lib/secrets';
import { playSound } from '../lib/sound';
import { Trophy as Cup } from './Icon';
import styles from './Secrets.module.css';

// A secret's toast goes by itself; the final one has a link, so it stays until closed.
const TOAST_MS = 4000;
const TOTAL = SECRET_IDS.length;

type Toast = { kind: 'one'; id: SecretId; count: number } | { kind: 'all' } | null;

// An original 12 by 12 pixel trophy, "#" gold and "+" its shade.
const TROPHY = [
  '############',
  '#+########+#',
  '#+########+#',
  ' #+######+# ',
  '  #######+  ',
  '   ######   ',
  '    ####    ',
  '     ##     ',
  '     ##     ',
  '    ####    ',
  '   ######   ',
  '   ######   ',
];

function Trophy() {
  const rects = (mark: string) =>
    TROPHY.flatMap((row, y) =>
      [...row].flatMap((c, x) => (c === mark ? [`M${x} ${y}h1v1h-1z`] : [])),
    ).join('');
  return (
    <svg viewBox="0 0 12 12" width="30" height="30" aria-hidden="true" shapeRendering="crispEdges">
      <path d={rects('#')} fill="var(--gold)" />
      <path d={rects('+')} fill="var(--gold2)" />
    </svg>
  );
}

function Name({ id }: { id: SecretId }) {
  const secret = secrets.find((s) => s.id === id);
  if (!secret) return null;
  if (!('night' in secret)) return <>{secret.name}</>;
  return (
    <>
      <span className={styles.day}>{secret.name}</span>
      <span className={styles.night}>{secret.night}</span>
    </>
  );
}

// PLAY-02: the tracker, the list with Reset, and the toast. Secrets need script, so nothing shows
// without it and no content sits behind them.
export function Secrets() {
  const found = useSyncExternalStore(subscribeSecrets, foundSecrets, () => null);
  const open = useSyncExternalStore(subscribeSecretsList, secretsListOpen, () => false);
  const [toast, setToast] = useState<Toast>(null);
  const tracker = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    function onSecret(event: Event) {
      const id: unknown = (event as CustomEvent<unknown>).detail;
      if (!isSecretId(id) || !unlockSecret(id)) return;
      playSound('fanfare');
      const count = foundSecrets().length;
      setToast(count === TOTAL ? { kind: 'all' } : { kind: 'one', id, count });
    }
    window.addEventListener(SECRET_EVENT, onSecret);
    return () => window.removeEventListener(SECRET_EVENT, onSecret);
  }, []);

  useEffect(() => {
    if (toast?.kind !== 'one') return;
    const timer = window.setTimeout(() => setToast(null), TOAST_MS);
    return () => window.clearTimeout(timer);
  }, [toast]);

  function onKeyDown(event: KeyboardEvent) {
    if (event.key !== 'Escape' || !open) return;
    setSecretsListOpen(false);
    // Focus goes back to the control that is on screen: the tracker, or in the desktop view the
    // tray's count, which stands in for it.
    const tray = document.querySelector<HTMLElement>('[data-tray-count]');
    const back = [tracker.current, tray].find((el) => el && el.getClientRects().length > 0);
    back?.focus();
  }

  if (found === null) return null;
  const count = found.length;
  const final = (
    <>
      {w.final} <a href={profile.cvUrl}>{w.finalLink}</a>
    </>
  );

  return (
    <div className={styles.secrets}>
      <div className={styles.toastArea} role="status" data-secret-toast="">
        {toast && (
          <div className={styles.toast}>
            <Trophy />
            <b>{w.title}</b>
            {toast.kind === 'one' ? (
              <>
                <span>
                  <Name id={toast.id} />
                </span>
                <small>
                  {toast.count}/{TOTAL}
                </small>
              </>
            ) : (
              <>
                <span>{final}</span>
                <button type="button" className="button" onClick={() => setToast(null)}>
                  {w.close}
                </button>
              </>
            )}
          </div>
        )}
      </div>
      <button
        ref={tracker}
        type="button"
        className={`button ${styles.tracker}`}
        aria-expanded={open}
        aria-controls="secrets-list"
        onClick={() => setSecretsListOpen(!open)}
        onKeyDown={onKeyDown}
      >
        <Cup kind="cup" size={18} />
        <span className={styles.word}>{w.tracker} </span>
        {count}/{TOTAL}
      </button>
      {open && (
        <section
          id="secrets-list"
          aria-labelledby="secrets-title"
          className={styles.panel}
          onKeyDown={onKeyDown}
        >
          <h2 id="secrets-title" className={styles.title}>
            {w.tracker}
          </h2>
          <ul className={styles.list}>
            {secrets.map((s) =>
              found.includes(s.id) ? (
                <li key={s.id} className={styles.found}>
                  ✓ <Name id={s.id} />
                </li>
              ) : (
                <li key={s.id}>
                  <span aria-hidden="true">{w.hidden}</span>
                  <span className={styles.sr} data-sr="">
                    {w.hiddenLabel}
                  </span>
                  {'desktop' in s && ` · ${w.desktopHint}`}
                </li>
              ),
            )}
          </ul>
          {count === TOTAL && <p className={styles.final}>{final}</p>}
          <button type="button" className="button" onClick={resetSecrets}>
            {w.reset}
          </button>
        </section>
      )}
    </div>
  );
}
