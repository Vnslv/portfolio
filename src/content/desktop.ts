// SITE-04: the desktop's icon labels and the sticky note, in the PRD's words. Each icon opens a
// section's window, or one of the desktop's own apps.
import type { SectionId } from '../lib/site';

import type { DeskIconName } from '../components/Icon';

export type DeskAppId = 'terminal' | 'cv' | 'recycle';

export const deskIcons: readonly {
  id: SectionId | DeskAppId;
  label: string;
  icon: DeskIconName;
}[] = [
  { id: 'welcome', label: 'Intro.exe', icon: 'exe' },
  { id: 'work', label: 'Work', icon: 'folder' },
  { id: 'awards', label: 'Awards', icon: 'trophy' },
  { id: 'tools', label: 'Toolbox', icon: 'toolbox' },
  { id: 'links', label: 'Links', icon: 'link' },
  { id: 'terminal', label: 'Terminal', icon: 'term' },
  { id: 'cv', label: 'CV.txt', icon: 'doc' },
  { id: 'recycle', label: 'Recycle Bin', icon: 'bin' },
];

// The desktop's own apps, which have no section on the page (SITE-04 acceptance 1).
export const DESK_APPS: readonly DeskAppId[] = ['terminal', 'cv', 'recycle'];

// CV.txt (SITE-04 acceptance 8): its title; the summary is the profile's own text, and the link is
// the terminal's CV link (LINK-02).
export const cvTxt = { title: 'CV.txt' } as const;

// The Recycle Bin (PLAY-04), in the PRD's words.
export const recycleBin = {
  title: 'Recycle Bin',
  files: ['old_bugs.js', 'sleep_schedule.txt', 'logo_v7_final_FINAL.png', 'tabs_vs_spaces.md'],
  restore: (file: string) => `Can't restore ${file}: Vonn already fixed it.`,
} as const;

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
