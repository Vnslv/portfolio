'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { awards } from '../../content/awards';
import { recycleBin } from '../../content/desktop';
import { profile } from '../../content/profile';
import { terminalWording } from '../../content/terminal';
import type { ReadyProject } from '../../content/types';
import { awardId, awardsForProject } from '../../lib/awards';
import { findSecret } from '../../lib/secrets';
import { AwardBadge } from '../AwardBadge';
import { DeskIcon, type DeskIconName } from '../Icon';
import { Details } from '../ProjectCard';
import winStyles from '../Window.module.css';
import styles from './Desktop.module.css';

// The title bar's buttons (SITE-04, design brief: _ , □ , ×, each with an accessible name).
const CONTROLS = [
  { action: 'minimize', name: 'Minimize', mark: '_' },
  { action: 'maximize', name: 'Maximize', mark: '□' },
  { action: 'close', name: 'Close', mark: '×' },
] as const;

export function Controls({ title, maximized }: { title: string; maximized: boolean }) {
  return CONTROLS.map((c) => (
    <button
      key={c.action}
      type="button"
      className="button"
      data-win-action={c.action}
      aria-label={`${c.name} ${title}`}
      aria-pressed={c.action === 'maximize' ? maximized : undefined}
    >
      <span aria-hidden="true">{c.mark}</span>
    </button>
  ));
}

// A desktop-only window (an app or a project), built like the page's section windows so the
// desktop places, stacks and drags it the same way. Shown only while open.
export function AppWindow({
  id,
  title,
  icon,
  maximized,
  children,
}: {
  id: string;
  title: string;
  icon: DeskIconName;
  maximized: boolean;
  children: ReactNode;
}) {
  return (
    <section className={winStyles.win} id={id} tabIndex={-1} aria-labelledby={`${id}-title`}>
      <h2 className={winStyles.title} id={`${id}-title`}>
        <DeskIcon name={icon} size={20} />
        {title}
      </h2>
      <div className={styles.controls} data-win-controls="">
        <Controls title={title} maximized={maximized} />
      </div>
      <div className={winStyles.body}>{children}</div>
    </section>
  );
}

// WORK-03: the project's own window, with the same details as on the page, and its awards linking
// to them (AWARD-02).
export function ProjectBody({ project, close }: { project: ReadyProject; close: () => void }) {
  return (
    <>
      {awardsForProject(project, awards).map((award) => (
        <AwardBadge key={awardId(award)} award={award} />
      ))}
      <Details project={project} enhanced onClose={close} closeWindow={close} />
    </>
  );
}

// SITE-04 acceptance 8: a short summary from the profile, and the CV download (LINK-02).
export function CvBody() {
  return (
    <div className={styles.note}>
      <p>
        <b>{profile.name}</b>
      </p>
      <p>{profile.intro}</p>
      <p>{profile.about}</p>
      {profile.cvUrl ? (
        <a className="button" href={profile.cvUrl}>
          {terminalWording.cvLink}
        </a>
      ) : null}
    </div>
  );
}

// PLAY-04: four joke files that cannot be restored. Opening the bin finds "Dumpster diver"
// (PLAY-02 trigger 7).
export function RecycleBody() {
  const [said, setSaid] = useState('');
  useEffect(() => findSecret('recycle'), []);
  return (
    <>
      <ul className={styles.files}>
        {recycleBin.files.map((file) => (
          <li key={file}>
            <button type="button" onClick={() => setSaid(recycleBin.restore(file))}>
              <DeskIcon name="doc" size={32} />
              <span data-bin-file="">{file}</span>
            </button>
          </li>
        ))}
      </ul>
      <p role="status" className={styles.said}>
        {said}
      </p>
    </>
  );
}
