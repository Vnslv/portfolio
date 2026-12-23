'use client';

import { useCallback, useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { DESK_APPS, deskIcons, stickyNote, type DeskAppId } from '../../content/desktop';
import { projects } from '../../content/projects';
import type { ReadyProject } from '../../content/types';
import { findSecret } from '../../lib/secrets';
import { setView } from '../../lib/view';
import { DeskIcon } from '../Icon';
import { OPEN_EVENT, Terminal, type OpenDetail } from '../Terminal';
import { AppWindow, Controls, CvBody, ProjectBody, RecycleBody } from './Apps';
import { DeskBar, Goodbye } from './DeskBar';
import styles from './Desktop.module.css';
import { PHONE_MAX, front, initial, place, reduce, shown, type View } from './windows';

// ADR 0002, SITE-04: the desktop layer, loaded only in the desktop view. The server-rendered
// section windows stay in the page in order; this layer shows, hides (with `hidden`), places and
// stacks them, and adds the icons, the sticky note, the taskbar (DeskBar), and the desktop's own
// windows (the apps and the project windows, in Apps). It marks the page ready while mounted, and
// only then does the desktop layout apply; when it goes, every section is put back as it was.

const WINDOW = 'main > section';
const POP_MS = 400;
// MOTION-03: a shaken window wobbles for 0.4 s. A shake is 4 turns of at least 12 px within 1.5 s.
const WOBBLE_MS = 450;
const SHAKE_TURNS = 4;
const SHAKE_STEP = 12;
const SHAKE_WITHIN_MS = 1500;
// MOTION-01: the Awards window opens just after Intro.exe, well within 2 s.
const AWARDS_AFTER_MS = 350;

// A project's window (WORK-03). Only a ready project has one (WORK-06).
const winOf = (projectId: string) => `${projectId}-window`;
const readyProjects = projects.filter((p): p is ReadyProject => p.ready);
const isApp = (id: string): id is DeskAppId => (DESK_APPS as readonly string[]).includes(id);

const sectionEl = (id: string) => document.querySelector<HTMLElement>(`${WINDOW}#${id}`);
const hashed = () =>
  location.hash ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const barHeight = () =>
  document.querySelector('[data-desk-bar]')?.getBoundingClientRect().height ?? 0;

export function Desktop() {
  // The page's section windows, then the desktop's own: the apps and the project windows.
  const [sectionIds] = useState(() =>
    [...document.querySelectorAll<HTMLElement>(WINDOW)].map((el) => el.id).filter(Boolean),
  );
  const [ids] = useState(() => [
    ...sectionIds,
    ...DESK_APPS,
    ...readyProjects.map((p) => winOf(p.id)),
  ]);
  const [main] = useState(() => document.querySelector('main'));
  const [state, dispatch] = useReducer(reduce, ids, initial);
  const [selected, setSelected] = useState<string | null>(null);
  const [off, setOff] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  // A slot for each window's buttons, right after its title, so they come first in its tab order.
  const [slots] = useState(() =>
    sectionIds.flatMap((id) => {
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
  // Windows to pop once they are on screen (an app or project window renders when it opens).
  const popping = useRef(new Set<string>());
  const live = useRef(state);
  useEffect(() => {
    live.current = state;
  }, [state]);

  const desk = useCallback((): View => {
    const top =
      window.innerWidth <= PHONE_MAX ? (icons.current?.getBoundingClientRect().bottom ?? 0) + 4 : 0;
    return { width: window.innerWidth, height: window.innerHeight - barHeight(), top };
  }, []);

  // Opening moves focus into the window, and closing gives it back to what opened it (NFR-04).
  const open = useCallback(
    (id: string, focus: { target?: string } | null, still = false) => {
      if (!ids.includes(id)) return;
      const was = live.current.wins[id];
      dispatch({ type: 'open', id, at: place(id, ids.indexOf(id), desk()) });
      if (!still && (!was?.open || was.minimized)) popping.current.add(id);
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

  // WORK-04: what a link, the address or open <name> points at opens its window. A project opens
  // its own window over the Work window; anything else in a section opens that section's window.
  const openTarget = useCallback(
    (target: Element | null) => {
      if (!target) return false;
      const project = target.closest('[data-project]')?.getAttribute('data-project');
      if (project && ids.includes(winOf(project))) {
        open('work', null);
        open(winOf(project), {});
        return true;
      }
      const section = target.closest<HTMLElement>(WINDOW);
      if (!section) return false;
      open(section.id, { target: target.id });
      return true;
    },
    [ids, open],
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

  // SITE-04 acceptance 6, PLAY-02: Tidy windows, or a shake, minimizes all but one window and
  // finds "Spring cleaning".
  const tidy = useCallback((keep: string | null) => {
    if (!keep) return;
    dispatch({ type: 'tidy', id: keep });
    findSecret('tidy');
  }, []);

  // Restart after shutting down: the desktop as on a later load, Intro.exe and then Awards.
  const restart = () => {
    setOff(false);
    dispatch({ type: 'reset', id: 'welcome' });
    open('welcome', null, true);
    if (window.innerWidth > PHONE_MAX) {
      open('awards', null);
      dispatch({ type: 'focus', id: 'welcome' });
    }
    requestAnimationFrame(() => menuButton.current?.focus());
  };

  // A window's taskbar button: the window in front minimizes; any other comes to the front.
  const task = (id: string) => {
    if (front(live.current) === id) dispatch({ type: 'minimize', id });
    else open(id, {});
  };

  // Ready mark, the opening and the clean-up. A layout effect: the mark (which hides the page's
  // taskbar) lands in the same task as the desktop's taskbar, so the two never show together.
  useLayoutEffect(() => {
    const root = document.documentElement;
    // On a resize the bar is measured again and every window is brought back on screen.
    const setBar = () => root.style.setProperty('--bar', `${barHeight()}px`);
    const onResize = () => {
      setBar();
      dispatch({ type: 'fit', id: 'welcome', view: desk() });
    };
    setBar();
    window.addEventListener('resize', onResize);
    root.dataset['desktopReady'] = '';
    for (const { id, slot } of slots) {
      sectionEl(id)?.querySelector(':scope > h1, :scope > h2')?.after(slot);
    }

    const first = root.hasAttribute('data-opening') && !reduced();
    // Intro.exe is readable from the first frame: it is simply there (MOTION-01).
    open('welcome', null, true);
    let timer = 0;
    // A window the address points at (WORK-04) opens last, in front; Awards then opens at once,
    // behind it. On a phone a second window would cover Intro.exe, so only Intro opens.
    const linked = hashed();
    if (window.innerWidth > PHONE_MAX) {
      // Intro.exe stays in front of Awards, so the intro reads in full (SITE-04 acceptance 3),
      // unless the visitor has brought another window forward in the meantime.
      const awards = () => {
        const keep = front(live.current) === 'welcome';
        open('awards', null);
        if (keep && !linked) dispatch({ type: 'focus', id: 'welcome' });
      };
      if (first && !linked) timer = window.setTimeout(awards, AWARDS_AFTER_MS);
      else awards();
    }
    openTarget(linked);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('resize', onResize);
      delete root.dataset['desktopReady'];
      slots.forEach(({ slot }) => slot.remove());
      root.style.removeProperty('--bar');
      for (const el of document.querySelectorAll<HTMLElement>(WINDOW)) {
        el.hidden = false;
        for (const p of ['--x', '--y', '--w', '--h', 'z-index']) el.style.removeProperty(p);
        for (const a of ['data-front', 'data-max', 'data-pop']) el.removeAttribute(a);
        el.classList.remove(styles.wobble ?? '');
      }
    };
  }, [open, openTarget, slots, desk]);

  // The state, onto the window elements, before the first paint of a newly opened one.
  useLayoutEffect(() => {
    const inFront = front(state);
    for (const id of ids) {
      const el = sectionEl(id);
      const win = state.wins[id];
      if (!el || !win) continue;
      el.hidden = !shown(state, id);
      el.style.setProperty('--x', `${win.x}px`);
      el.style.setProperty('--y', `${win.y}px`);
      el.style.setProperty('--w', `${win.w}px`);
      if (win.h) el.style.setProperty('--h', `${win.h}px`);
      else el.style.removeProperty('--h');
      el.style.zIndex = String(state.order.indexOf(id) + 1);
      el.toggleAttribute('data-front', id === inFront);
      el.toggleAttribute('data-max', win.maximized);
      if (popping.current.delete(id) && !el.hidden) {
        el.setAttribute('data-pop', '');
        window.setTimeout(() => el.removeAttribute('data-pop'), POP_MS);
      }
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

    // WORK-03: in the Work window a project is a folder. A click selects it; a double click, or
    // one activation by keyboard or touch, opens its window. The card never unfolds here.
    const folderOf = (node: Element | null) => {
      const summary = node?.closest('summary');
      const id = summary?.closest('[data-project]')?.getAttribute('data-project');
      return summary && id && windowOf(summary)?.id === 'work' ? { summary, id } : null;
    };

    function onClick(event: MouseEvent) {
      const node = event.target instanceof Element ? event.target : null;
      const folder = folderOf(node);
      if (folder) {
        event.preventDefault();
        if (event.detail === 0 || touch.current) open(winOf(folder.id), {});
        for (const s of document.querySelectorAll('#work summary[data-selected]')) {
          s.removeAttribute('data-selected');
        }
        folder.summary.setAttribute('data-selected', '');
        return;
      }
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
      openTarget(document.getElementById(decodeURIComponent(link.hash.slice(1))));
    }

    function onDouble(event: MouseEvent) {
      const folder = folderOf(event.target instanceof Element ? event.target : null);
      if (folder) open(winOf(folder.id), {});
    }

    // A link pasted or set on the open desktop (WORK-04), and open <name> from either terminal.
    const onHash = () => openTarget(hashed());
    function onOpen(event: Event) {
      const { id } = (event as CustomEvent<OpenDetail>).detail;
      if (openTarget(document.getElementById(id))) event.preventDefault();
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
      touch.current = event.pointerType === 'touch';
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
      // Shake: count the turns of a quick side-to-side drag.
      const began = performance.now();
      let lastX = event.clientX;
      let way = 0;
      let run = 0;
      let turns = 0;
      let shaken = false;
      const move = (e: PointerEvent) => {
        const step = e.clientX - lastX;
        lastX = e.clientX;
        if (step !== 0) {
          if (Math.sign(step) === way) run += Math.abs(step);
          else {
            if (way !== 0 && run >= SHAKE_STEP) turns += 1;
            way = Math.sign(step);
            run = Math.abs(step);
          }
        }
        if (!shaken && turns >= SHAKE_TURNS && performance.now() - began < SHAKE_WITHIN_MS) {
          shaken = true;
          tidy(win.id);
          const wobble = styles.wobble ?? '';
          win.classList.add(wobble);
          window.setTimeout(() => win.classList.remove(wobble), WOBBLE_MS);
        }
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
    document.addEventListener('dblclick', onDouble);
    window.addEventListener('hashchange', onHash);
    window.addEventListener(OPEN_EVENT, onOpen);
    document.addEventListener('keydown', onKey);
    document.addEventListener('focusin', onFocus);
    document.addEventListener('pointerdown', onDown);
    return () => {
      document.removeEventListener('click', onClick);
      document.removeEventListener('dblclick', onDouble);
      window.removeEventListener('hashchange', onHash);
      window.removeEventListener(OPEN_EVENT, onOpen);
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('focusin', onFocus);
      document.removeEventListener('pointerdown', onDown);
    };
  }, [open, openTarget, close, desk, tidy]);

  // A single click selects an icon and a double click opens it; with the keyboard (Enter or
  // Space) and on touch, one activation opens it (design, Desktop view).
  const iconClick = (id: string, keyboard: boolean) => {
    if (keyboard || touch.current) open(id, {});
    else setSelected(id);
  };

  const apps = deskIcons.filter((icon) => ids.includes(icon.id));
  const titles = new Map<string, string>([
    ...slots.map((s) => [s.id, s.title] as const),
    ...apps.filter((a) => isApp(a.id)).map((a) => [a.id, a.label] as const),
    ...readyProjects.map((p) => [winOf(p.id), p.name] as const),
  ]);
  const inFront = front(state);

  // The desktop's own windows, while open, as sections of the page's main (so they are placed,
  // stacked and dragged as the section windows are).
  const own = (id: string) => {
    const max = !!state.wins[id]?.maximized;
    const title = titles.get(id) ?? id;
    const app = apps.find((a) => a.id === id);
    if (app && isApp(app.id)) {
      const body =
        app.id === 'terminal' ? <Terminal /> : app.id === 'cv' ? <CvBody /> : <RecycleBody />;
      return (
        <AppWindow id={id} title={title} icon={app.icon} maximized={max}>
          {body}
        </AppWindow>
      );
    }
    const project = readyProjects.find((p) => winOf(p.id) === id);
    if (!project) return null;
    return (
      <AppWindow id={id} title={title} icon="folder" maximized={max}>
        <ProjectBody project={project} close={() => close(id)} />
      </AppWindow>
    );
  };

  return (
    <>
      <DeskBar
        tasks={ids
          .filter((id) => state.wins[id]?.open)
          .map((id) => ({ id, title: titles.get(id) ?? id, front: id === inFront }))}
        apps={apps}
        menuButton={menuButton}
        onTask={task}
        onApp={(id) => open(id, {})}
        onTidy={() => tidy(front(live.current))}
        onShutDown={() => setOff(true)}
      />
      {off && <Goodbye onRestart={restart} />}
      {slots.map(({ id, title, slot }) =>
        createPortal(<Controls title={title} maximized={!!state.wins[id]?.maximized} />, slot, id),
      )}
      {main &&
        ids
          .filter((id) => !sectionIds.includes(id) && state.wins[id]?.open)
          .map((id) => createPortal(own(id), main, id))}
      <nav aria-label="Desktop">
        <ul ref={icons} className={styles.icons}>
          {apps.map((icon) => (
            <li key={icon.id}>
              <button
                type="button"
                className={styles.icon}
                data-desk-icon={icon.id}
                data-selected={selected === icon.id ? '' : undefined}
                onPointerDown={(e) => {
                  touch.current = e.pointerType === 'touch';
                }}
                onClick={(e) => iconClick(icon.id, e.detail === 0)}
                onDoubleClick={() => open(icon.id, {})}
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
