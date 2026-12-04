import { describe, expect, it } from 'vitest';
import { awards } from '../content/awards';
import { profile } from '../content/profile';
import { projects } from '../content/projects';
import { terminalWording as w } from '../content/terminal';
import { toolBoard as tools } from '../content/tools';
import { awardsToShow } from './awards';
import { COMMANDS, run, type Answer } from './terminal';

// PLAY-01 acceptance 1 to 3 (without desktop and page, T06), PLAY-02 triggers 1 and 2.
const light = { theme: 'light', sound: false } as const;
const texts = (a: Answer) => a.lines.map((l) => ('text' in l ? l.text : `[${l.link.label}]`));

describe('run', () => {
  it('help lists every command of this ticket', () => {
    expect(texts(run('help', light))).toEqual([
      'Commands: help, whoami, projects, awards, tools, open <name>, cv, hire, sudo hire vonn, theme, sound, desktop, page, clear',
    ]);
    expect(COMMANDS).toHaveLength(14);
  });

  it('whoami is the profile name and intro', () => {
    expect(texts(run('whoami', light))).toEqual([profile.name, profile.intro]);
  });

  it('projects lists each project with its role label, padded into columns', () => {
    const lines = texts(run('projects', light));
    expect(lines).toHaveLength(projects.length);
    projects.forEach((p, i) => {
      expect(lines[i]?.startsWith(p.name)).toBe(true);
      expect(lines[i]?.endsWith(p.roleLabel)).toBe(true);
    });
    // The role labels line up.
    expect(new Set(lines.map((l, i) => l.indexOf(projects[i].roleLabel))).size).toBe(1);
  });

  it('awards lists the shown awards: placement then hackathon', () => {
    const lines = texts(run('awards', light));
    const shown = awardsToShow(awards);
    expect(lines).toHaveLength(shown.length);
    shown.forEach((a, i) => {
      expect(lines[i]).toContain(a.placement);
      expect(lines[i]).toContain(a.hackathon);
    });
  });

  it('tools lists each group with its tools', () => {
    expect(texts(run('tools', light))).toEqual(
      tools.groups.map((g) => `${g.name}: ${g.tools.map((t) => t.name).join(', ')}`),
    );
  });

  it('cv is the resume link', () => {
    const answer = run('cv', light);
    expect(answer.lines).toEqual([{ link: { label: w.cvLink, url: profile.cvUrl } }]);
  });

  it('hire and sudo hire vonn use the approved lines; sudo finds its secret', () => {
    expect(texts(run('hire', light))).toEqual([w.hire]);
    const sudo = run('  SUDO   hire  Vonn ', light);
    expect(texts(sudo)).toEqual([w.sudoPassword, w.sudoGranted, `[${w.cvLink}]`]);
    expect(sudo.secrets).toEqual(['terminal', 'sudo']);
  });

  it('every known command finds the terminal secret; an unknown one does not', () => {
    for (const c of ['help', 'whoami', 'projects', 'awards', 'tools', 'cv', 'hire', 'clear']) {
      expect(run(c, light).secrets).toEqual(['terminal']);
    }
    expect(run('make coffee', light).secrets).toEqual([]);
  });

  it('theme switches and names the theme now in force; sound switches and says so', () => {
    // T06: desktop and page switch the view and name the view now in force (owner wording).
    expect(run('desktop', light)).toMatchObject({
      action: { kind: 'view', view: 'desktop' },
      secrets: ['terminal'],
    });
    expect(texts(run('desktop', light))).toEqual(['Desktop view']);
    expect(run(' PAGE ', light)).toMatchObject({ action: { kind: 'view', view: 'page' } });
    expect(texts(run('page', light))).toEqual(['Page view']);
    expect(run('theme', light)).toMatchObject({ action: { kind: 'theme' } });
    expect(texts(run('theme', light))).toEqual(['Dark theme']);
    expect(texts(run('theme', { theme: 'dark', sound: false }))).toEqual(['Light theme']);
    expect(run('sound', light)).toMatchObject({ action: { kind: 'sound' } });
    expect(texts(run('sound', light))).toEqual([w.soundOn]);
    expect(texts(run('sound', { theme: 'light', sound: true }))).toEqual([w.soundOff]);
  });

  it('clear clears; empty input does nothing', () => {
    expect(run('clear', light)).toMatchObject({ lines: [], action: { kind: 'clear' } });
    expect(run('   ', light)).toEqual({ lines: [], secrets: [] });
  });

  it('open finds a project by id or name, and a section by id or label', () => {
    expect(run('open idiya', light).action).toEqual({ kind: 'open', id: 'idiya', project: true });
    expect(run('open UMak Kalinga', light).action).toEqual({
      kind: 'open',
      id: 'umak-kalinga',
      project: true,
    });
    expect(run('open projects', light).action).toEqual({
      kind: 'open',
      id: 'work',
      project: false,
    });
    expect(run('open links', light).action).toEqual({ kind: 'open', id: 'links', project: false });
    expect(run('open idiya', light).lines).toEqual([]);
  });

  it('open with an unknown name answers the not-found line and opens nothing', () => {
    const answer = run('open nothing', light);
    expect(answer.action).toBeUndefined();
    expect(texts(answer)).toEqual(["No section or project called 'nothing'. Try projects."]);
  });

  it('an unknown command gives the approved line with the typed text kept as plain text', () => {
    expect(texts(run('make coffee', light))).toEqual([
      "'make coffee' is not recognized as a command. Try help.",
    ]);
    const html = run('<img src=x onerror=alert(1)>', light);
    // Text lines are rendered as text, never as markup; the typed text is kept exactly.
    expect(html.lines).toEqual([
      { text: "'<img src=x onerror=alert(1)>' is not recognized as a command. Try help." },
    ]);
  });
});
