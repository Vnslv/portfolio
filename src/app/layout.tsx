import type { Metadata } from 'next';
import { IBM_Plex_Sans, Pixelify_Sans } from 'next/font/google';
import type { ReactNode } from 'react';
import { analyticsScript } from '@/lib/analytics';
import { sentryScripts } from '@/lib/sentry';
import { profile } from '@/content/profile';
import { SITE_TITLE } from '@/lib/site';
import { themeInitScript } from '@/lib/theme';
import { viewInitScript } from '@/lib/view';
import './tokens.css';

const pixelify = Pixelify_Sans({
  subsets: ['latin'],
  weight: ['500', '700'],
  variable: '--font-pixelify',
  display: 'swap',
  preload: false,
});

const plex = IBM_Plex_Sans({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-plex',
  display: 'swap',
  preload: false,
});

// Search and link previews, built only from the owner's intro and about text (SITE-02); owner,
// polish round 1 (2026-12-23).
const DESCRIPTION = `${profile.name}: ${profile.intro.toLowerCase()}. ${profile.about}`;

export const metadata: Metadata = {
  title: `${SITE_TITLE}, ${profile.intro.toLowerCase()}`,
  description: DESCRIPTION,
  openGraph: { title: SITE_TITLE, description: DESCRIPTION, type: 'profile' },
};

// MOTION-01: marks the first view of a visit before the first paint, so the opening neither starts
// late nor plays again. A constant string. It reads one session flag, which the motion component
// sets, and nothing else; a blocked store counts as a first view. With reduced motion set, or on a
// page without the opening, the mark does nothing. A blocked store is logged here, because the
// motion component does not run on every page, or at all if the page scripts fail; the second mark
// keeps the component from logging it again.
// NFR-06, ADR 0003: read when the page is built; only a build on Vercel gets the tag.
const analytics = analyticsScript({ VERCEL: process.env.VERCEL });
// NFR-05, ADR 0003: Sentry only when the build has its public loader address.
const sentry = sentryScripts(process.env.NEXT_PUBLIC_SENTRY_LOADER_URL);

const openingScript = `(function(){var d=document.documentElement;try{if(sessionStorage.getItem('opening'))return}catch(e){console.warn('motion: session storage is blocked, so the opening and confetti play on each load');d.setAttribute('data-storage-warned','')}d.setAttribute('data-opening','')})()`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // The head scripts set data-theme, data-view and data-opening before React hydrates, so the attributes differ on purpose.
    <html lang="en" className={`${pixelify.variable} ${plex.variable}`} suppressHydrationWarning>
      <head>
        {/* A constant string from src/lib/theme.ts, never visitor input. */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script dangerouslySetInnerHTML={{ __html: openingScript }} />
        {/* SITE-01, ADR 0002: a constant string from src/lib/view.ts, never visitor input. */}
        <script dangerouslySetInnerHTML={{ __html: viewInitScript }} />
        {/* NFR-06, ADR 0003: Vercel Web Analytics, page views only. */}
        {analytics ? <script src={analytics.src} defer={analytics.defer} /> : null}
        {/* NFR-05, ADR 0003: the setup (a constant string from src/lib/sentry.ts) must run before the loader. */}
        {sentry ? <script dangerouslySetInnerHTML={{ __html: sentry.setup }} /> : null}
        {sentry ? (
          <script
            src={sentry.loader.src}
            crossOrigin={sentry.loader.crossOrigin}
            defer={sentry.loader.defer}
          />
        ) : null}
      </head>
      <body>{children}</body>
    </html>
  );
}
