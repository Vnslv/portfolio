'use client';

import { useEffect } from 'react';

// ADR 0002: the desktop layer, loaded only in the desktop view. Once it runs it marks the page
// ready, and only then does the desktop layout apply; it takes the mark away when it goes (the
// visitor switched to the page view). The windows, icons and taskbar come in T07 to T09.
export function Desktop() {
  useEffect(() => {
    const root = document.documentElement;
    root.dataset['desktopReady'] = '';
    return () => {
      delete root.dataset['desktopReady'];
    };
  }, []);
  return null;
}
