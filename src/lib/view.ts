// SITE-01: the page view and the desktop view of the one page (ADR 0002). The visitor's choice is
// kept on the device and sent nowhere; without one, the width picks.
export type View = 'page' | 'desktop';

export const VIEW_KEY = 'view';
export const DESKTOP_MIN = 900;

const BLOCKED_MESSAGE = 'view: device storage is blocked, so the view follows the screen width';
const NOT_SAVED_MESSAGE = 'view: could not save the choice, so it lasts for this page view only';

export function isView(value: unknown): value is View {
  return value === 'page' || value === 'desktop';
}

export function resolveView(stored: string | null, width: number): View {
  if (isView(stored)) return stored;
  return width >= DESKTOP_MIN ? 'desktop' : 'page';
}

// The switch names the view it goes to (design, Views; owner-approved wording).
export function switchLabel(view: View): 'Try the desktop' | 'View as page' {
  return view === 'page' ? 'Try the desktop' : 'View as page';
}

// What the terminal's desktop and page commands answer (owner wording, 2026-12-04).
export function viewName(view: View): 'Desktop view' | 'Page view' {
  return view === 'desktop' ? 'Desktop view' : 'Page view';
}

type WritableStorage = Pick<Storage, 'setItem'>;

// False when the choice could not be kept; the view still switches for this page view.
export function storeView(storage: WritableStorage | null, view: View): boolean {
  try {
    if (!storage) return false;
    storage.setItem(VIEW_KEY, view);
    return true;
  } catch {
    // Expected when storage is blocked: logged, and the choice lasts only for this page view.
    console.warn(NOT_SAVED_MESSAGE);
    return false;
  }
}

// Runs in <head> before first paint, like the theme script. Resizing later never switches views.
export const viewInitScript = `(function(){var s=null;try{s=localStorage.getItem(${JSON.stringify(VIEW_KEY)})}catch(e){console.warn(${JSON.stringify(BLOCKED_MESSAGE)})}document.documentElement.dataset.view=(s==="page"||s==="desktop")?s:(innerWidth>=${DESKTOP_MIN}?"desktop":"page")})()`;

// In the browser: the view in force is the attribute the head script set.
const listeners = new Set<() => void>();

export function currentView(): View {
  const value = document.documentElement.dataset['view'];
  return isView(value) ? value : 'page';
}

export function subscribeView(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function setView(view: View): void {
  document.documentElement.dataset['view'] = view;
  let storage: WritableStorage | null = null;
  try {
    storage = window.localStorage;
  } catch {
    // Expected when storage is blocked: storeView logs that the choice is not kept.
    storage = {
      setItem: () => {
        throw new Error('blocked');
      },
    };
  }
  storeView(storage, view);
  listeners.forEach((listener) => listener());
}
