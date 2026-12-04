'use client';

import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { deskIcons, stickyNote } from '../../content/desktop';
import { setView } from '../../lib/view';
import { DeskIcon } from '../Icon';
import styles from './Desktop.module.css';
import { PHONE_MAX, front, initial, place, reduce, shown, type View } from './windows';

// ADR 0002, SITE-04: the desktop layer, loaded only in the desktop view. The server-rendered
// section windows stay in the page in order; this layer shows, hides (with `hidden`), places and
// stacks them, and adds the icons and the sticky note. It marks the page ready while mounted, and
// only then does the desktop layout apply; when it goes, every section is put back as it was.

const WINDOW = 'main > section';
// The title bar's buttons (SITE-04, design brief: _ , □ , ×, each with an accessible name).
const CONTROLS = [
  { action: 'minimize', name: 'Minimize', mark: '_' },
  { action: 'maximize', name: 'Maximize', mark: '□' },
  { action: 'close', name: 'Close', mark: '×' },
] as const;
const POP_MS = 400;
// MOTION-01: the Awards window opens just after Intro.exe, well within 2 s.
const AWARDS_AFTER_MS = 350;

const sectionEl = (id: string) => document.querySelector<HTMLElement>(`${WINDOW}#${id}`);
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const barHeight = () =>
  document.querySelector('nav[aria-label="Taskbar"]')?.getBoundingClientRect().height ?? 0;

export function Desktop() {
  const [ids] = useState(() =>
    [...document.querySelectorAll<HTMLElement>(WINDOW)].map((el) => el.id).filter(Boolean),
  );
  const [state, dispatch] = useReducer(reduce, ids, initial);
  const [selected, setSelected] = useState<string | null>(null);
  // A slot for each window's buttons, right after its title, so they come first in its tab order.
  const [slots] = useState(() =>
    ids.flatMap((id) => {
      const title = sectionEl(id)?.querySelector<HTMLElement>(':scope > h1, :scope > h2');
      if (!title) return [];
      const slot = document.createElement('div');
      slot.className = styles.controls ?? '';
      slot.setAttribute('data-win-controls', '');
      return [{ id, title: title.textContent?.trim() ?? id, slot }];
    }),
  );
  const icons = useRef<HTMLUListElement>(null);
  const openers = useRef(new Map<string, HTMLElement>());
  const pending = useRef<{ id: string; target?: string } | null>(null);
  const touch = useRef(false);
  const live = useRef(state);
  useEffect(() => {
    live.current = state;
  }, [state]);

  const desk = useCallback((): View => {
    const top =
      window.innerWidth <= PHONE_MAX ? (icons.current?.getBoundingClientRect().bottom ?? 0) + 4 : 0;
    return { width: window.innerWidth, height: window.innerHeight - barHeight(), top };
  }, []);

  const pop = (id: string) => {
    const el = sectionEl(id);
    if (!el) return;
    el.setAttribute('data-pop', '');
    window.setTimeout(() => el.removeAttribute('data-pop'), POP_MS);
  };

  // Opening moves focus into the window, and closing gives it back to what opened it (NFR-04).
  const open = useCallback(
    (id: string, focus: { target?: string } | null, still = false) => {
      if (!ids.includes(id)) return;
      const was = live.current.wins[id];
      dispatch({ type: 'open', id, at: place(id, ids.indexOf(id), desk()) });
      if (!still && (!was?.open || was.minimized)) pop(id);
      if (focus) {
        const from = document.activeElement;
        if (from instanceof HTMLElement && !sectionEl(id)?.contains(from)) {
          openers.current.set(id, from);
        }
        pending.current = { id, ...focus };
      }
    },
    [ids, desk],
  );

  const iconFor = (id: string) =>
    icons.current?.querySelector<HTMLButtonElement>(`[data-desk-icon="${id}"]`) ?? null;

  const close = useCallback((id: string) => {
    dispatch({ type: 'close', id });
    const back = openers.current.get(id);
    openers.current.delete(id);
    requestAnimationFrame(() => {
      const to = back?.isConnected && back.checkVisibility() ? back : iconFor(id);
      to?.focus();
    });
  }, []);

  // Ready mark, the opening and the clean-up.
  useEffect(() => {
    const root = document.documentElement;
    const setBar = () => root.style.setProperty('--bar', `${barHeight()}px`);
    setBar();
    window.addEventListener('resize', setBar);
    root.dataset['desktopReady'] = '';
    for (const { id, slot } of slots) {
      sectionEl(id)?.querySelector(':scope > h1, :scope > h2')?.after(slot);
    }

    const first = root.hasAttribute('data-opening') && !reduced();
    // Intro.exe is readable from the first frame: it is simply there (MOTION-01).
    open('welcome', null, true);
    let timer = 0;
    // On a phone a second window would cover Intro.exe, so only Intro opens.
    if (window.innerWidth > PHONE_MAX) {
      if (first) timer = window.setTimeout(() => open('awards', null), AWARDS_AFTER_MS);
      else open('awards', null);
    }
    const hashed = location.hash
      ? document.getElementById(decodeURIComponent(location.hash.slice(1)))
      : null;
    const section = hashed?.closest<HTMLElement>(WINDOW);
    if (section && hashed) open(section.id, { target: hashed.id });

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('resize', setBar);
      delete root.dataset['desktopReady'];
      slots.forEach(({ slot }) => slot.remove());
      root.style.removeProperty('--bar');
      for (const el of document.querySelectorAll<HTMLElement>(WINDOW)) {
        el.hidden = false;
        for (const p of ['--x', '--y', '--w', 'z-index']) el.style.removeProperty(p);
        for (const a of ['data-front', 'data-max', 'data-pop']) el.removeAttribute(a);
      }
    };
  }, [open, slots]);

  // The state, onto the section elements.
  useEffect(() => {
    const inFront = front(state);
    for (const id of ids) {
      const el = sectionEl(id);
      const win = state.wins[id];
      if (!el || !win) continue;
      el.hidden = !shown(state, id);
      el.style.setProperty('--x', `${win.x}px`);
      el.style.setProperty('--y', `${win.y}px`);
      el.style.setProperty('--w', `${win.w}px`);
      el.style.zIndex = String(state.order.indexOf(id) + 1);
      el.toggleAttribute('data-front', id === inFront);
      el.toggleAttribute('data-max', win.maximized);
    }
    const next = pending.current;
    if (!next) return;
    pending.current = null;
    requestAnimationFrame(() => {
      const el = sectionEl(next.id);
      if (!el || el.hidden) return;
      el.focus({ preventScroll: true });
      const target = next.target ? document.getElementById(next.target) : null;
      if (target && target !== el) target.scrollIntoView({ block: 'nearest' });
    });
  }, [state, ids]);

  // Title-bar buttons, links to a section, Escape, bringing to the front, and dragging.
  useEffect(() => {
    const windowOf = (node: EventTarget | null) =>
      node instanceof Element ? node.closest<HTMLElement>(WINDOW) : null;

    function onClick(event: MouseEvent) {
      const node = event.target instanceof Element ? event.target : null;
      const button = node?.closest<HTMLElement>('[data-win-action]');
      const win = windowOf(button ?? null);
      if (button && win) {
        const action = button.dataset['winAction'];
        if (action === 'close') close(win.id);
        if (action === 'maximize') dispatch({ type: 'maximize', id: win.id });
        if (action === 'minimize') {
          dispatch({ type: 'minimize', id: win.id });
          requestAnimationFrame(() => iconFor(win.id)?.focus());
        }
        return;
      }
      // A link to a section or a project opens and focuses its window; the link still works as a
      // link, so the address and the project's own opening are unchanged (WORK-04).
      const link = node?.closest<HTMLAnchorElement>('a[href*="#"]');
      if (!link || link.pathname !== location.pathname) return;
      const target = document.getElementById(decodeURIComponent(link.hash.slice(1)));
      const section = target?.closest<HTMLElement>(WINDOW);
      if (target && section) open(section.id, { target: target.id });
    }

    function onKey(event: KeyboardEvent) {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      const win = windowOf(document.activeElement);
      if (win && !win.hidden) close(win.id);
    }

    function onFocus(event: FocusEvent) {
      const win = windowOf(event.target);
      if (win) dispatch({ type: 'focus', id: win.id });
    }

    function onDown(event: PointerEvent) {
      const win = windowOf(event.target);
      if (!win) return;
      dispatch({ type: 'focus', id: win.id });
      const title = event.target instanceof Element ? event.target.closest('h1, h2') : null;
      const at = live.current.wins[win.id];
      if (
        !title ||
        title.parentElement !== win ||
        event.button !== 0 ||
        !at ||
        at.maximized ||
        window.innerWidth <= PHONE_MAX
      ) {
        return;
      }
      event.preventDefault();
      const dx = event.clientX - at.x;
      const dy = event.clientY - at.y;
      let x = at.x;
      let y = at.y;
      const move = (e: PointerEvent) => {
        x = e.clientX - dx;
        y = e.clientY - dy;
        win.style.setProperty('--x', `${x}px`);
        win.style.setProperty('--y', `${y}px`);
      };
      const up = () => {
        document.removeEventListener('pointermove', move);
        document.removeEventListener('pointerup', up);
        dispatch({ type: 'move', id: win.id, x, y, view: desk() });
      };
      document.addEventListener('pointermove', move);
      document.addEventListener('pointerup', up);
    }

    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    document.addEventListener('focusin', onFocus);
    document.addEventListener('pointerdown', onDown);
    return () => {
      document.removeEventListener('click', onClick);
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('focusin', onFocus);
      document.removeEventListener('pointerdown', onDown);
    };
  }, [open, close, desk]);

  // A single click selects an icon and a double click opens it; with the keyboard (Enter or
  // Space) and on touch, one activation opens it (design, Desktop view).
  const iconClick = (id: string, keyboard: boolean) => {
    if (keyboard || touch.current) open(id, {});
    else setSelected(id);
  };

  return (
    <>
      {slots.map(({ id, title, slot }) =>
        createPortal(
          CONTROLS.map((c) => (
            <button
              key={c.action}
              type="button"
              className="button"
              data-win-action={c.action}
              aria-label={`${c.name} ${title}`}
              aria-pressed={c.action === 'maximize' ? !!state.wins[id]?.maximized : undefined}
            >
              <span aria-hidden="true">{c.mark}</span>
            </button>
          )),
          slot,
          id,
        ),
      )}
      <nav aria-label="Desktop">
        <ul ref={icons} className={styles.icons}>
          {deskIcons
            .filter((icon) => ids.includes(icon.section))
            .map((icon) => (
              <li key={icon.section}>
                <button
                  type="button"
                  className={styles.icon}
                  data-desk-icon={icon.section}
                  data-selected={selected === icon.section ? '' : undefined}
                  onPointerDown={(e) => {
                    touch.current = e.pointerType === 'touch';
                  }}
                  onClick={(e) => iconClick(icon.section, e.detail === 0)}
                  onDoubleClick={() => open(icon.section, {})}
                >
                  <DeskIcon name={icon.icon} />
                  <span>{icon.label}</span>
                </button>
              </li>
            ))}
        </ul>
      </nav>
      <aside className={styles.sticky} data-sticky="" aria-label="Sticky note">
        <p>
          <b>{stickyNote.hello}</b>
        </p>
        <p>{stickyNote.body}</p>
        <p>
          {stickyNote.hurry}{' '}
          <button type="button" className="button" onClick={() => setView('page')}>
            {stickyNote.switchLabel}
          </button>
        </p>
      </aside>
    </>
  );
}
