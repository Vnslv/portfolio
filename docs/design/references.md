# References

Page type: single-page personal portfolio in a 90s desktop style. Sources read or searched 2026-11-24. Nothing is copied: the look is original, with no operating system logos, icons, or artwork.

| Reference | Structure | What it does well |
| --- | --- | --- |
| [98.css](https://jdan.github.io/98.css/) (read) | Component showcase: windows, title bars, buttons, tabs, trees, status bars. MIT. | Retro controls on semantic HTML, labeled inputs, named icon buttons. Says accessibility is a primary goal. |
| PostHog: [why the site looks like an OS](https://posthog.com/blog/why-os) (read), [engineering handbook](https://posthog.com/handbook/engineering/posthog-com/technical-architecture) (search summary) | Desktop-style windows with snapping. | The handbook describes a traditional navigation mode, used on mobile. The metaphor gives way on small screens. |
| [Many0nne/portfolio](https://github.com/Many0nne/portfolio) (search summary only) | Portfolio as a retro desktop: boot screen, taskbar, resizable windows. | Shows how far the metaphor can go. A boot screen delays content, so this design has none (NFR-01). |

Not used: henryheffernan.com and dustinbrett.com showed only a title without JavaScript, so their structure could not be read.

## Redesign References (2026-12-04, PRD 0.7.0)

Page type: the same portfolio as a web desktop (desktop view) plus an interactive page (phones). Two were opened in a real browser this time, at about 930 by 870 px.

| Reference | Structure | What it does well, or the lesson |
| --- | --- | --- |
| [dustinbrett.com](https://dustinbrett.com) (daedalOS, rendered) | Full-screen wallpaper, two columns of desktop icons top left, a thin dark taskbar with a menu, a search button and a clock. **No window is open on first load.** | Icons and taskbar read instantly as "a computer". Lesson: with nothing open, a visitor sees no name and no work, so this design opens Intro.exe and Awards on load (SITE-04). |
| [poolsuite.net](https://poolsuite.net) (rendered) | A retro-styled desktop site. **The first screenshot was a blank cream screen**; the text fetch showed a boot background image. | Lesson: a script-drawn desktop paints nothing until it loads. This design paints the page layout first and switches once the desktop is ready (SITE-01, NFR-08). |
| [PostHog](https://posthog.com) (text read; earlier [why-os](https://posthog.com/blog/why-os) read 2026-11-24) | OS-style windows on desktop, a traditional navigation mode on mobile. | Two modes for two screen sizes, as SITE-01 now requires. |
| [windows93.net](https://www.windows93.net) (text only, script-drawn) | Not read: only the title came back. | Not used. |

## Lessons For This Site

- Content must be readable without JavaScript and without dragging anything.
- The retro look is a skin on a normal page with headings, links, and buttons.
- On phones, windows become full-width panels.
