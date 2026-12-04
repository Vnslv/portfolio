import type { Secret, SecretsWording } from './types';

// PLAY-02: the eight secrets in the order the PRD lists them, with the PRD's names.
export const secrets = [
  { id: 'terminal', name: 'Hacker voice' },
  { id: 'sudo', name: 'sudo hire vonn' },
  { id: 'clouds', name: 'Cloud popper', night: 'Star popper' },
  { id: 'photo', name: '8-bit mode' },
  { id: 'name', name: 'Name dropper' },
  { id: 'trophies', name: 'Trophy hunter' },
  { id: 'recycle', name: 'Dumpster diver', desktop: true },
  { id: 'tidy', name: 'Spring cleaning', desktop: true },
] as const satisfies readonly Secret[];

// PLAY-02 wording; the hidden and hint labels are the owner's (2026-12-04).
export const secretsWording: SecretsWording = {
  tracker: 'Secrets',
  title: 'Achievement unlocked',
  hidden: '???',
  hiddenLabel: 'Hidden secret',
  desktopHint: 'hidden in the desktop view',
  reset: 'Reset secrets',
  close: 'Close',
  final: 'All 8 secrets found! Thanks for exploring.',
  finalLink: 'Download my CV',
};
