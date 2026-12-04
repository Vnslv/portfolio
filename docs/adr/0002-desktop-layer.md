# ADR 0002: Desktop view as a client layer over the server-rendered page

**Date:** 2026-12-04
**Status:** Accepted (amended 2026-12-05 by the owner: the page stays unseen until the desktop is ready, plan 02 Round 11)
**PRD IDs:** SITE-01, SITE-04, WORK-04, MOTION-01, NFR-01, NFR-04, NFR-08, NFR-09

## Context

PRD 0.7.0 asks for two views of the same five sections: a page view (phones, below 900 px) and a VonnOS desktop view (900 px and wider), switchable both ways and remembered on the device (SITE-01, SITE-04). The page must stay readable without JavaScript and before any animation (NFR-08), meet LCP at most 2.5 s and a Lighthouse score of at least 90 on phones and desktop (NFR-01), meet WCAG 2.2 AA (NFR-04), keep shared `#links` working (WORK-04), and add no runtime dependencies (NFR-09). Today the site is one server-rendered Next.js page of fixed windows (`src/app/page.tsx`).

## Decision

Keep the server-rendered page as the only DOM. A head script sets `data-view` on `<html>` before the first paint, from the saved choice or the width. In the desktop view a separate client chunk, loaded only there, turns the same section windows into floating windows and adds the desktop-only parts (icons, taskbar, menu, terminal app, Recycle Bin, CV.txt, project windows). The desktop layout applies only after that chunk marks `<html>` with `data-desktop-ready`. Until then the page stays unseen (still laid out) so it never jumps between layouts; if the chunk fails, the page layout shows after 2 seconds. Without JavaScript no view is set and the page layout shows at once. Closed windows stay in the DOM with `hidden`. Window dragging, sound and confetti are hand-written.

Owner picked this approach on 2026-12-04 ([design](../design/2026-12-04-interactive-redesign-design.md), approach 1).

## Alternatives

- **Desktop at its own address (`/desktop`).** Simpler, but breaks the single page (SITE-01), splits shared links (WORK-04) and keeps two layouts of the same content in step.
- **Client-side desktop app with the page as a mode.** Most freedom for windows, but nothing paints before JavaScript loads, breaking NFR-01 and NFR-08, and it discards most of the current build and tests.

## Consequences

- Easier: content, `#links`, no-JavaScript reading and existing tests carry over; phones never download the desktop code.
- Harder: each section must look right as a page block and as a floating window; the switch from page layout to desktop happens once after load and must stay within the 2 s opening (MOTION-01); E2E, axe and Lighthouse must cover both views.
- Revisit if the desktop chunk cannot meet the desktop budget in NFR-01, or if a requirement needs content that exists only in the desktop view.
