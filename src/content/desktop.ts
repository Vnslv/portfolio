// SITE-04: the desktop's icon labels and the sticky note, in the PRD's words. Terminal, CV.txt and
// Recycle Bin join the icons in T09.
import type { SectionId } from '../lib/site';

import type { DeskIconName } from '../components/Icon';

export const deskIcons: readonly { section: SectionId; label: string; icon: DeskIconName }[] = [
  { section: 'welcome', label: 'Intro.exe', icon: 'exe' },
  { section: 'work', label: 'Work', icon: 'folder' },
  { section: 'awards', label: 'Awards', icon: 'trophy' },
  { section: 'tools', label: 'Toolbox', icon: 'toolbox' },
  { section: 'links', label: 'Links', icon: 'link' },
];

export const stickyNote = {
  hello: "Hi, I'm Vonn!",
  body: 'Double-click an icon to open it, and drag windows around. 8 secrets are hidden here.',
  hurry: 'In a hurry?',
  switchLabel: 'View as page',
} as const;

// The taskbar's menu (design, Desktop view; approved board): the VonnOS button, the strip and the
// two actions after the apps.
export const deskMenu = {
  button: 'VonnOS',
  strip: 'VonnOS 26',
  tidy: 'Tidy windows',
  shutDown: 'Shut down...',
} as const;

// The goodbye screen, in the PRD's words (SITE-04).
export const shutDown = {
  message: 'Shutting down VonnOS... Thanks for stopping by.',
  restart: 'Restart',
} as const;

// The taskbar tray's count reads "Secrets n/8" to assistive technology (PLAY-02 tracker wording).
export const trayCount = { name: 'Secrets' } as const;
