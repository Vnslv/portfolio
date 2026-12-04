// SITE-04: the state of the desktop's windows, as a pure reducer. The section elements themselves
// stay in the page in order; this only says which are shown, where, and which is in front.

export type Win = {
  open: boolean;
  minimized: boolean;
  maximized: boolean;
  x: number;
  y: number;
  w: number;
};

export type WinState = {
  wins: Record<string, Win>;
  // Open windows, back to front.
  order: string[];
};

// The desk: the screen above the taskbar. top is where windows start on a phone, under the icons.
export type View = { width: number; height: number; top?: number };

export type WinAction =
  | { type: 'open'; id: string; at?: Pick<Win, 'x' | 'y' | 'w'> }
  | { type: 'focus'; id: string }
  | { type: 'minimize'; id: string }
  | { type: 'maximize'; id: string }
  | { type: 'close'; id: string }
  | { type: 'move'; id: string; x: number; y: number; view: View }
  // Minimizes every window but this one (Tidy windows, or a shake).
  | { type: 'tidy'; id: string }
  // Everything closed again, for a restart after shutting down.
  | { type: 'reset'; id: string };

// Below this width windows open full width, one in front (SITE-04 acceptance 9).
export const PHONE_MAX = 639;
// Room kept on screen when a window is dragged away, so its title bar can always be reached.
const KEEP_X = 80;
const KEEP_Y = 40;

export function initial(ids: readonly string[]): WinState {
  const wins: Record<string, Win> = {};
  for (const id of ids) {
    wins[id] = { open: false, minimized: false, maximized: false, x: 0, y: 0, w: 0 };
  }
  return { wins, order: [] };
}

export function shown(state: WinState, id: string): boolean {
  const win = state.wins[id];
  return !!win && win.open && !win.minimized;
}

// The window in front: the last shown one.
export function front(state: WinState): string | null {
  for (let i = state.order.length - 1; i >= 0; i -= 1) {
    const id = state.order[i];
    if (id && shown(state, id)) return id;
  }
  return null;
}

const toFront = (order: string[], id: string) => [...order.filter((o) => o !== id), id];

export function reduce(state: WinState, action: WinAction): WinState {
  const win = state.wins[action.id];
  if (!win) return state;
  const set = (next: Partial<Win>, order = state.order): WinState => ({
    wins: { ...state.wins, [action.id]: { ...win, ...next } },
    order,
  });
  switch (action.type) {
    case 'open':
      return set(
        { open: true, minimized: false, ...(win.open ? {} : action.at) },
        toFront(state.order, action.id),
      );
    case 'focus':
      return shown(state, action.id) ? set({}, toFront(state.order, action.id)) : state;
    case 'minimize':
      return win.open ? set({ minimized: true }) : state;
    case 'maximize':
      return win.open
        ? set({ maximized: !win.maximized, minimized: false }, toFront(state.order, action.id))
        : state;
    case 'close':
      return set(
        { open: false, minimized: false, maximized: false },
        state.order.filter((o) => o !== action.id),
      );
    case 'tidy': {
      const wins: Record<string, Win> = {};
      for (const [id, w] of Object.entries(state.wins)) {
        wins[id] = id !== action.id && w.open ? { ...w, minimized: true } : w;
      }
      const kept = { ...win, open: true, minimized: false };
      return { wins: { ...wins, [action.id]: kept }, order: toFront(state.order, action.id) };
    }
    case 'reset':
      return initial(Object.keys(state.wins));
    case 'move': {
      const { view } = action;
      const x = Math.min(Math.max(action.x, KEEP_X - win.w), view.width - KEEP_X);
      const y = Math.min(Math.max(action.y, 0), view.height - KEEP_Y);
      return set({ x: Math.round(x), y: Math.round(y) });
    }
  }
}

// Where a window opens (design brief, Windows): Intro.exe at the left after the icons, the trophy
// cabinet below and to its right, overlapping; the others cascade. Every window fits across.
const WIDTH: Record<string, number> = {
  welcome: 560,
  awards: 560,
  work: 640,
  tools: 600,
  terminal: 520,
  recycle: 340,
};
const AT: Record<string, [number, number]> = {
  welcome: [120, 16],
  awards: [240, 300],
  terminal: [160, 24],
  recycle: [560, 300],
};

export function place(id: string, index: number, view: View): Pick<Win, 'x' | 'y' | 'w'> {
  if (view.width <= PHONE_MAX) return { x: 0, y: view.top ?? 0, w: view.width };
  const w = Math.min(WIDTH[id] ?? 500, view.width - 16);
  const [x0, y0] = AT[id] ?? [150 + 30 * index, 40 + 30 * index];
  return { x: Math.max(8, Math.min(x0, view.width - w - 8)), y: y0, w };
}
