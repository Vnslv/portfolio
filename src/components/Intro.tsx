'use client';

import Image from 'next/image';
import { useRef, useState } from 'react';
import { profile as content } from '../content/profile';
import type { Profile, ProjectImage } from '../content/types';
import { findSecret } from '../lib/secrets';
import { playSound } from '../lib/sound';
import { LinkItem } from './Links';
import { Terminal } from './Terminal';
import { ViewSwitch } from './ViewSwitch';
import { Window } from './Window';
import styles from './Intro.module.css';

// The picture space is reserved by CSS (aspect ratio) before the image loads. A failed image shows
// its description in the same space, with script (here) and without it (the browser draws the
// description of a failed image; the CSS keeps it readable).
// The picture shows the small copy when there is one (NFR-01); the photo is not a link.
// The original 12 by 3 pixel sunglasses of the 8-bit look (PLAY-04).
const SUNGLASSES = 'M0 0h12v1H0zM0 1h5v2H1V2H0zM7 1h5v1h-1v1H7z';

function ProfilePhoto({ photo }: { photo: ProjectImage }) {
  const shown = photo.small ?? photo.src;
  const [failed, setFailed] = useState(false);
  // PLAY-04: every third click on the photo turns the 8-bit look on or off; the first time finds
  // "8-bit mode" (PLAY-02). The picture and its description stay as they are.
  const [eightBit, setEightBit] = useState(false);
  const clicks = useRef(0);
  const click = () => {
    clicks.current += 1;
    if (clicks.current % 3 !== 0) return;
    setEightBit((on) => !on);
    playSound('open');
    findSecret('photo');
  };
  // The message is the path that was requested, nothing else: no visitor data. The image is
  // unmounted when it fails, so it reports once. next/image sets the address again when it
  // mounts, so a failure before the page hydrates reaches this handler too.
  const fail = () => {
    console.warn(`profile: image failed to load ${shown}`);
    setFailed(true);
  };
  return (
    <figure
      className={failed ? `${styles.picture} ${styles.failed}` : styles.picture}
      data-8bit={eightBit ? '' : undefined}
      onClick={click}
    >
      {failed ? (
        <p className={styles.broken}>{photo.alt}</p>
      ) : (
        <Image
          src={shown}
          alt={photo.alt}
          fill
          unoptimized
          loading="eager"
          sizes="(min-width: 640px) 180px, 108px"
          className={styles.img}
          onError={fail}
        />
      )}
      {eightBit && (
        <svg
          className={styles.sunglasses}
          data-sunglasses=""
          viewBox="0 0 12 3"
          shapeRendering="crispEdges"
          aria-hidden="true"
        >
          {/* Big square pixels for the photo: one sample in each 8 px cell, spread over it. */}
          <defs>
            <filter id="pixel-photo" x="0" y="0">
              <feFlood x="3" y="3" width="2" height="2" />
              <feComposite width="8" height="8" />
              <feTile result="grid" />
              <feComposite in="SourceGraphic" in2="grid" operator="in" />
              <feMorphology operator="dilate" radius="4" />
            </filter>
          </defs>
          <path d={SUNGLASSES} fill="var(--edge)" />
        </svg>
      )}
    </figure>
  );
}

export function Intro({ profile = content }: { profile?: Profile }) {
  return (
    <Window id="welcome" title="Welcome" icon="home">
      <div className={styles.intro}>
        {profile.photo ? (
          <ProfilePhoto photo={profile.photo} />
        ) : (
          /* Labeled placeholder with reserved space until the owner supplies a photo. */
          <div className={styles.photo}>&lt;your photo&gt;</div>
        )}
        <div className={styles.text}>
          <h1 className={styles.name}>{profile.name}</h1>
          <p className={styles.lead}>{profile.intro}</p>
          {/* The owner's about text, unchanged; labeled placeholder until supplied (SITE-02). */}
          <p>{profile.about?.trim() ? profile.about : '<your about text>'}</p>
          <div className={styles.row}>
            <a className="button" href="#work">
              See my projects
            </a>
            <LinkItem label="Resume" icon="doc" url={profile.cvUrl} newTab={false} />
            <ViewSwitch />
          </div>
          <Terminal />
        </div>
      </div>
    </Window>
  );
}
