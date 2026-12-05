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
