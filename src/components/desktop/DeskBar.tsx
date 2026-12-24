'use client';

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
  type RefObject,
} from 'react';
import { createPortal } from 'react-dom';
import { deskMenu, shutDown, trayCount, type deskIcons } from '../../content/desktop';
import {
  SECRET_IDS,
  foundSecrets,
  secretsListOpen,
  setSecretsListOpen,
  subscribeSecrets,
  subscribeSecretsList,
} from '../../lib/secrets';
import { setView, switchLabel } from '../../lib/view';
import { DeskIcon, Trophy } from '../Icon';
import { SoundToggle } from '../SoundToggle';
import { ThemeToggle } from '../ThemeToggle';
import styles from './DeskBar.module.css';

export type Task = { id: string; title: string; front: boolean };
type App = (typeof deskIcons)[number];

const noSecrets = () => null;
const clockText = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

function MenuItem({
  label,
  icon,
  onSelect,
}: {
  label: string;
  icon?: App['icon'];
  onSelect: () => void;
}) {
  return (
    <button type="button" role="menuitem" tabIndex={-1} className={styles.item} onClick={onSelect}>
      {icon ? <DeskIcon name={icon} size={20} /> : <span className={styles.blank} />}
      {label}
    </button>
  );
}

// SITE-04 acceptance 4 and 5: the desktop's taskbar. From the left: the VonnOS menu, View as page,
// a button for each open window (the one in front pressed), then the tray: the secrets count, the
// sound toggle, the theme toggle and a clock (design brief, Taskbar (desktop)).
export function DeskBar({
  tasks,
  apps,
  menuButton,
  onTask,
  onApp,
  onTidy,
  onShutDown,
}: {
  tasks: Task[];
  apps: App[];
  menuButton: RefObject<HTMLButtonElement | null>;
  onTask: (id: string) => void;
  onApp: (id: string) => void;
  onTidy: () => void;
  onShutDown: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [clock, setClock] = useState(clockText);
  const start = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const found = useSyncExternalStore(subscribeSecrets, foundSecrets, noSecrets);
  const listOpen = useSyncExternalStore(subscribeSecretsList, secretsListOpen, () => false);

  useEffect(() => {
    const timer = window.setInterval(() => setClock(clockText()), 15_000);
    return () => window.clearInterval(timer);
  }, []);

  // The menu opens with its first item focused, and a press outside closes it.
  useEffect(() => {
    if (!open) return;
    list.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !start.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [open]);

  const close = (refocus: boolean) => {
    setOpen(false);
    if (refocus) menuButton.current?.focus();
  };

  // Arrows, Home and End move through the items; Escape closes and returns focus (NFR-04).
  function onMenuKey(event: KeyboardEvent<HTMLDivElement>) {
    const items = [...(list.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])];
    const at = items.indexOf(document.activeElement as HTMLElement);
    const go = (i: number) => items[(i + items.length) % items.length]?.focus();
    if (event.key === 'Escape') close(true);
    else if (event.key === 'ArrowDown') go(at + 1);
    else if (event.key === 'ArrowUp') go(at - 1);
    else if (event.key === 'Home') go(0);
    else if (event.key === 'End') go(items.length - 1);
    else if (event.key === 'Tab') setOpen(false);
    else return;
    if (event.key !== 'Tab') event.preventDefault();
    event.stopPropagation();
  }

  return (
    <nav className={styles.bar} aria-label="Taskbar" data-desk-bar="">
      <div ref={start} className={styles.start}>
        <button
          ref={menuButton}
          type="button"
          className={`button ${styles.vonnos}`}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls="desk-menu"
          onClick={() => setOpen((now) => !now)}
        >
          <DeskIcon name="exe" size={16} />
          {deskMenu.button}
        </button>
        {open && (
          <div
            id="desk-menu"
            className={styles.menu}
            role="menu"
            aria-label={deskMenu.button}
            onKeyDown={onMenuKey}
          >
            <div className={styles.strip} aria-hidden="true">
              {deskMenu.strip}
            </div>
            <div ref={list} className={styles.items} role="none">
              {apps.map((app) => (
                <MenuItem
                  key={app.id}
                  label={app.label}
                  icon={app.icon}
                  onSelect={() => {
                    close(false);
                    onApp(app.id);
                  }}
                />
              ))}
              <hr role="separator" className={styles.rule} />
              <MenuItem
                label={deskMenu.tidy}
                onSelect={() => {
                  close(true);
                  onTidy();
                }}
              />
              <MenuItem
                label={deskMenu.shutDown}
                onSelect={() => {
                  close(false);
                  onShutDown();
                }}
              />
            </div>
          </div>
        )}
      </div>
      <button type="button" className={`button ${styles.page}`} onClick={() => setView('page')}>
        {switchLabel('desktop')}
      </button>
      <div className={styles.tasks} data-tasks="">
        {tasks.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`button ${styles.task}`}
            aria-pressed={t.front}
            onClick={() => onTask(t.id)}
          >
            {t.title}
          </button>
        ))}
      </div>
      <div className={styles.tray}>
        <button
          type="button"
          className={styles.count}
          data-tray-count=""
          aria-expanded={listOpen}
          aria-controls="secrets-list"
          onClick={() => setSecretsListOpen(!listOpen)}
          // NFR-04: Escape closes the list from the count that opened it too; focus stays here.
          onKeyDown={(event) => {
            if (event.key === 'Escape' && listOpen) setSecretsListOpen(false);
          }}
        >
          <Trophy kind="cup" size={16} />
          <span className={styles.sr}>{trayCount.name} </span>
          {found?.length ?? 0}/{SECRET_IDS.length}
        </button>
        <SoundToggle />
        <ThemeToggle />
        <time className={styles.clock}>{clock}</time>
      </div>
    </nav>
  );
}

// PLAY-04, SITE-04: the goodbye screen after "Shut down...", in front of everything, with Restart.
// While it shows nothing behind it can be reached.
export function Goodbye({ onRestart }: { onRestart: () => void }) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const others = [...document.body.children].filter(
      (el): el is HTMLElement => el instanceof HTMLElement && el !== box.current,
    );
    others.forEach((el) => (el.inert = true));
    box.current?.querySelector('button')?.focus();
    return () => others.forEach((el) => (el.inert = false));
  }, []);

  return createPortal(
    <div
      ref={box}
      className={styles.off}
      role="dialog"
      aria-modal="true"
      aria-labelledby="goodbye-message"
      onKeyDown={(event) => {
        // Restart is the only control here.
        if (event.key === 'Tab') event.preventDefault();
      }}
    >
      <p id="goodbye-message">{shutDown.message}</p>
      <button type="button" className="button" onClick={onRestart}>
        {shutDown.restart}
      </button>
    </div>,
    document.body,
  );
}
