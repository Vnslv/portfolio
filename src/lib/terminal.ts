// PLAY-01: the terminal's commands. A pure function: it returns the lines to print, what to do,
// and the secrets found (PLAY-02 triggers 1 and 2). It stores and sends nothing.
import { awards } from '../content/awards';
import { profile } from '../content/profile';
import { projects } from '../content/projects';
import { terminalWording as w } from '../content/terminal';
import { toolBoard } from '../content/tools';
import { awardsToShow } from './awards';
import type { SecretId } from './secrets';
import { SECTIONS } from './site';
import { toggleLabel, type Theme } from './theme';
import { viewName, type View } from './view';

export const COMMANDS = [
  'help',
  'whoami',
  'projects',
  'awards',
  'tools',
  'open <name>',
  'cv',
  'hire',
  'sudo hire vonn',
  'theme',
  'sound',
  'desktop',
  'page',
  'clear',
] as const;

export type Line = { text: string } | { link: { label: string; url: string | undefined } };

export type Action =
  | { kind: 'open'; id: string; project: boolean }
  | { kind: 'theme' }
  | { kind: 'sound' }
  | { kind: 'view'; view: View }
  | { kind: 'clear' };

export type Answer = { lines: Line[]; action?: Action; secrets: SecretId[] };

export type TerminalState = { theme: Theme; sound: boolean };

const text = (t: string): Line => ({ text: t });
const cv: Line = { link: { label: w.cvLink, url: profile.cvUrl } };

// Lowercase, with runs of spaces and hyphens treated alike, so "UMak Kalinga" finds umak-kalinga.
const key = (s: string) =>
  s
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, ' ');

function open(name: string): Answer {
  const wanted = key(name);
  const project = projects.find((p) => key(p.id) === wanted || key(p.name) === wanted);
  if (project)
    return {
      lines: [],
      action: { kind: 'open', id: project.id, project: true },
      secrets: ['terminal'],
    };
  const section = SECTIONS.find((s) => key(s.id) === wanted || key(s.label) === wanted);
  if (section && (section.id !== 'awards' || awardsToShow(awards).length > 0)) {
    return {
      lines: [],
      action: { kind: 'open', id: section.id, project: false },
      secrets: ['terminal'],
    };
  }
  return { lines: [text(w.openMissing(name.trim()))], secrets: ['terminal'] };
}

function columns(rows: readonly (readonly [string, string])[]): Line[] {
  const width = Math.max(...rows.map(([a]) => a.length)) + 2;
  return rows.map(([a, b]) => text(a.padEnd(width) + b));
}

export function run(input: string, state: TerminalState): Answer {
  const typed = input.trim();
  const command = key(typed);
  const known = (lines: Line[], action?: Action): Answer => ({
    lines,
    ...(action ? { action } : {}),
    secrets: ['terminal'],
  });

  if (!command) return { lines: [], secrets: [] };
  if (command === 'open' || command.startsWith('open ')) return open(typed.slice(4));

  switch (command) {
    case 'help':
      return known([text(w.helpLead + COMMANDS.join(', '))]);
    case 'whoami':
      return known([text(profile.name), text(profile.intro)]);
    case 'projects':
      return known(columns(projects.map((p) => [p.name, p.roleLabel] as const)));
    case 'awards':
      return known(columns(awardsToShow(awards).map((a) => [a.placement, a.hackathon] as const)));
    case 'tools':
      return known(
        toolBoard.groups.map((g) => text(`${g.name}: ${g.tools.map((t) => t.name).join(', ')}`)),
      );
    case 'cv':
      return known([cv]);
    case 'hire':
      return known([text(w.hire)]);
    case 'sudo hire vonn':
      return {
        lines: [text(w.sudoPassword), text(w.sudoGranted), cv],
        secrets: ['terminal', 'sudo'],
      };
    case 'theme':
      // The toggle names the theme it switches to, which is the one now in force.
      return known([text(toggleLabel(state.theme))], { kind: 'theme' });
    case 'sound':
      return known([text(state.sound ? w.soundOff : w.soundOn)], { kind: 'sound' });
    case 'desktop':
    case 'page':
      return known([text(viewName(command))], { kind: 'view', view: command });
    case 'clear':
      return known([], { kind: 'clear' });
    default:
      return { lines: [text(w.unknown(typed))], secrets: [] };
  }
}
