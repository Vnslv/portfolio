'use client';

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import { terminalWording as w } from '../content/terminal';
import { findSecret } from '../lib/secrets';
import { playSound, setSoundEnabled, soundEnabled } from '../lib/sound';
import { run, type Action, type Line } from '../lib/terminal';
import { isTheme, resolveTheme, type Theme } from '../lib/theme';
import { setView } from '../lib/view';
import { screenConfetti } from './Motion';
import styles from './Terminal.module.css';

type Entry = { id: number; command: string; lines: Line[] };

const never = () => () => undefined;

// The theme in force, as the theme toggle reads it: data-theme, else the device setting.
function currentTheme(): Theme {
  const attr = document.documentElement.dataset['theme'] ?? null;
  return resolveTheme(
    isTheme(attr) ? attr : null,
    matchMedia('(prefers-color-scheme: dark)').matches,
  );
}

// WORK-04: a section or project link. The page's own hash handling expands a linked project; when
// the address already points there, it is expanded and scrolled to directly.
function openLink(id: string, project: boolean) {
  if (location.hash !== `#${id}`) {
    location.hash = id;
    return;
  }
  const target = document.getElementById(id);
  const details = project ? target?.querySelector('details') : null;
  if (details) details.open = true;
  target?.scrollIntoView();
}

// The desktop listens for this and opens the window, cancelling the event; in the page view nobody
// does, and the link opens as on the page.
export const OPEN_EVENT = 'vonn:open';
export type OpenDetail = { id: string; project: boolean };

function act(action: Action | undefined) {
  if (!action) return;
  if (action.kind === 'open') {
    const detail: OpenDetail = { id: action.id, project: action.project };
    const event = new CustomEvent(OPEN_EVENT, { detail, cancelable: true });
    if (window.dispatchEvent(event)) openLink(action.id, action.project);
  }
  // The theme toggle's own button, so its label and the stored choice change as with a click.
  if (action.kind === 'theme') {
    document.querySelector<HTMLButtonElement>('[data-theme-slot] button')?.click();
  }
  if (action.kind === 'view') setView(action.view);
  if (action.kind === 'sound') {
    const on = !soundEnabled();
    setSoundEnabled(on);
    if (on) playSound('chime');
  }
}

// PLAY-01 in the intro. Nothing typed is stored or sent: commands live in this component's memory
// for the arrow keys and are gone on reload. The prompt is rendered on the server so the intro
// never shifts, and is disabled until script can answer.
export function Terminal() {
  const ready = useSyncExternalStore(
    never,
    () => true,
    () => false,
  );
  const [entries, setEntries] = useState<Entry[]>([]);
  const [value, setValue] = useState('');
  const history = useRef<string[]>([]);
  const cursor = useRef(0);
  const nextId = useRef(0);
  const output = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = output.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [entries]);

  function submit(event: FormEvent) {
    event.preventDefault();
    const command = value;
    setValue('');
    if (!command.trim()) return;
    history.current.push(command);
    cursor.current = history.current.length;
    const answer = run(command, { theme: currentTheme(), sound: soundEnabled() });
    if (answer.action?.kind === 'clear') setEntries([]);
    else setEntries((all) => [...all, { id: nextId.current++, command, lines: answer.lines }]);
    act(answer.action);
    answer.secrets.forEach(findSecret);
    // sudo hire vonn throws confetti (MOTION-02; owner, 2026-12-04, moved from T03 to T05).
    if (answer.secrets.includes('sudo')) screenConfetti();
  }

  function recall(event: KeyboardEvent<HTMLInputElement>) {
    const step = event.key === 'ArrowUp' ? -1 : event.key === 'ArrowDown' ? 1 : 0;
    if (!step || history.current.length === 0) return;
    event.preventDefault();
    cursor.current = Math.min(history.current.length, Math.max(0, cursor.current + step));
    setValue(history.current[cursor.current] ?? '');
  }

  const grown = value !== '' || entries.length > 0;

  return (
    <div className={styles.term} data-terminal="" data-grown={grown ? '' : undefined}>
      <div className={styles.greeting}>
        {w.greeting[0]}
        <b>{w.greeting[1]}</b>
        {w.greeting[2]}
      </div>
      <div ref={output} className={styles.output} role="log" aria-live="polite">
        {entries.map((entry) => (
          <div key={entry.id}>
            <div className={styles.echo}>
              {w.prompt} {entry.command}
            </div>
            {entry.lines.map((line, i) =>
              'text' in line ? (
                <div key={i}>{line.text}</div>
              ) : (
                <div key={i}>
                  <a href={line.link.url}>{line.link.label}</a>
                </div>
              ),
            )}
          </div>
        ))}
      </div>
      <form className={styles.line} onSubmit={submit}>
        <span aria-hidden="true">{w.prompt}</span>
        <input
          aria-label={w.name}
          className={styles.input}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={recall}
          disabled={!ready}
          placeholder={w.placeholder}
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="send"
        />
      </form>
    </div>
  );
}
