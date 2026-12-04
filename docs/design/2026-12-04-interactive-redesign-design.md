# Interactive Redesign: VonnOS Desktop + Playground Page

**Date:** 2026-12-04
**Status:** Ready for the owner's approval (builder check done 2026-12-04)
**Board:** [hook-board.html](hook-board.html), direction C, with the owner's changes below
**Requirements:** `docs/PRD.md` 0.6.0. This document proposes PRD changes; it does not make them. The owner applies them through `grill-spec` before any plan.

## Why

The owner accepted the site on 2026-12-01 and now finds it **too bland**. The goal is a site that **hooks the visitor and is more interactive**, while keeping the **same 90s retro desktop style** (owner, 2026-12-04).

Visitors are recruiters, hiring managers, teachers and peers (PRD, Users And Roles). A recruiter gives the site seconds, often on a phone from LinkedIn; a peer will poke at everything. The design has to work for both: the name, roles, awards and work are never hidden behind play, and play rewards anyone who stays.

## Goals

- First impression that feels like using a computer, not reading a page.
- Things to discover: a terminal, secrets with a counter, a trophy shelf, easter eggs.
- Phone visitors get the same playfulness in a layout made for phones.
- Everything a recruiter needs (name, intro, awards, projects, CV, profiles) is reachable in one tap or click from the first screen in both views.

## Non-goals

- New content. All text, projects, awards, tools and links stay in `src/content/` and owner-supplied (CONT-01).
- A blog, a contact form, accounts, a database (PRD, Out Of Scope).
- A second address. It stays one page (SITE-01).

## Anti-goals (a failure even if it works)

- Any play that **blocks or delays** the first look: no boot screen, no forced intro, no "click to start" (owner cut the boot screen, 2026-12-04).
- Anything that **fires while someone is reading**: no screensaver (owner cut it).
- Effects that **hurt reading**: no CRT scanlines (owner cut them).
- Sound that plays without the visitor turning it on.
- A look that copies a real operating system's branding. The desktop is an original "VonnOS": the existing bevel style, original pixel icons, no third-party OS names, logos or sounds.
- Breaking what holds today: page speed (NFR-01), accessibility (NFR-04), motion limits (NFR-08), shared `#project` links (WORK-04).

## Decisions (owner, 2026-12-04)

1. **Direction C:** a desktop view and a page view of the same content.
2. **Page first on phones, desktop first on bigger screens.**
3. **Both views are interactive.** The page view is the playground page (board direction B), not a plain list, and phone visitors can switch to the desktop.
4. **Hooks kept:** run> terminal; secrets counter; trophy shelf with confetti; draggable windows with shake to tidy (desktop only); sound effects, off by default; easter eggs.
5. **Hooks cut:** boot screen, screensaver, CRT scanlines.
6. **Build approach 1** (below).

## Approaches

| | Approach | Trade-off |
| --- | --- | --- |
| **1 (picked)** | **Desktop as a layer over today's page.** The server-rendered page stays the base and becomes the playground. On bigger screens a client layer, loaded only there, turns the same section windows into floating desktop windows and adds desktop-only pieces. | Keeps content visible without JavaScript, phone speed, accessibility, `#links` and existing tests. Each section must look right as a page block and as a floating window. |
| 2 | Desktop at its own address (`/desktop`), page at `/`. | Simpler, but breaks the single page (SITE-01), splits shared links, and duplicates layout. |
| 3 | Rebuild as a client-side desktop app with the page as a mode. | Most freedom for windows, but nothing shows before JavaScript loads (NFR-01, NFR-08 break) and most of today's work is thrown away. |

Owner picked 1 (2026-12-04): approach 2 breaks SITE-01, approach 3 breaks NFR-01 and NFR-08.

## How it works

### Views

- Two views of the **one page**: `page` and `desktop`. Same sections, same order, same DOM: intro, awards, work, tools, links (SITE-01).
- **Default:** `desktop` when the viewport is at least 900 px wide (the existing desktop breakpoint), otherwise `page`. *Agent call: 900 px matches `page.module.css`.*
- A head script, like the theme script in `layout.tsx`, sets `data-view` on `<html>` before the first paint. It reads the visitor's saved choice first, then the width.
- **First paint is always the page layout.** The desktop layout only applies once the desktop layer has loaded and marks `<html>` ready (`data-desktop-ready`). In the desktop view, the switch from page to desktop happens once, early, and is played as the opening (windows pop into place). If the layer fails to load or errors, the mark is never set and the visitor keeps the page view, so nothing is ever hidden without a working desktop. *Agent call, from the builder check: this is what keeps NFR-08 ("all content visible without JavaScript and before any animation") and "Intro readable from the first frame" both true.*
- **Closed windows stay in the DOM.** In the ready desktop, a closed or minimized section window is hidden with the `hidden` attribute and opened again from its icon, the menu, the taskbar or a link. All five sections stay in the page source in order (SITE-01). *Agent call.*
- **Switching:** "View as page" in the desktop taskbar and the intro window; "Try the desktop" in the page view's intro and taskbar. The choice is saved on the device (local storage, like the theme) and sent nowhere.
- **Without JavaScript**, or if the desktop layer fails to load, the visitor gets the page view, fully readable.
- Resizing the window does not switch views after load; only the switch buttons do. *Agent call: avoids the layout jumping under the visitor.*

### Page view (all phones; bigger screens on request)

Today's page, with today's opening (windows opening in sequence, the small startup box) and once-per-visit awards confetti kept as they are (MOTION-01, MOTION-02). *Agent call: these were approved and do not block reading; the cut boot screen was a different, blocking thing.* Plus these additions:

- **Intro:** a run> terminal under the about text (see Terminal), and a "Try the desktop" button next to Download CV.
- **Awards:** a pixel trophy shelf above today's award list. Trophies: a cup for champions, a medal otherwise. Clicking or tapping a trophy makes it hop, bursts confetti from it, and highlights that award's entry. **Every award fact stays visible without clicking** (AWARD-01 unchanged); the shelf adds play, not gates.
- **Work:** unchanged behavior (filter, typed terminal line, expanding cards).
- **Tools:** the current pixel board; pieces also make a short note when sound is on.
- **Secrets tracker:** a small "Secrets 2/8" button in the corner; it expands to a list where found secrets show their name and unfound ones show "? ? ? ? ?".
- **Sky:** clouds by day and stars by night can be tapped to pop (an easter egg).

### Desktop view (bigger screens by default; phones on request)

- **Desktop icons** down the left: Intro.exe, Work, Awards, Toolbox, Links, Terminal, CV.txt, Recycle Bin. The Links icon opens the links section window. The Intro window also carries Download CV, GitHub and LinkedIn, so profiles are one click from the first screen. *Agent call, from the builder check.*
- **Section links** (`#work`, `#awards` and the others) open and focus that window in the desktop view, and scroll to the section in the page view. A link never changes the saved view. *Agent call.* A single click selects; a double click opens. On touch and with the keyboard (Enter), one activation opens.
- **Sticky note** at top right: a short hello, how to use the desktop, the number of secrets, and "In a hurry? View as page". Owner supplies or approves the wording.
- **Windows:** the five section windows become floating windows. Each can be opened, focused (brought to front), moved by its title bar, minimized, maximized and closed. Project details open as their own window from the Work folder view.
- **On load:** Intro.exe is open and readable from the first frame; the Awards window opens just after it (MOTION-01 opening). Nothing waits on animation.
- **Taskbar:** a "VonnOS" menu button, View as page, one button per open window, and a tray with the secrets count, a sound toggle, the theme toggle and a clock.
- **VonnOS menu:** opens any app, "Tidy windows" (the button version of shake to tidy), and "Shut down…" (a goodbye screen with a Restart button, an easter egg).
- **Shake to tidy:** shaking a window by its title bar minimizes every other window.
- **Recycle Bin:** a few joke files; opening one says it can't be restored. Owner approves the joke text.
- **CV.txt:** a notepad window with a short summary drawn from existing content, plus the Download CV link (LINK-02).
- **Phones in desktop view:** windows open full width, one at a time in front; icons form a grid at the top. *Agent call.*

### Terminal

- Available in both views: inside the intro in the page view, and as the Terminal app on the desktop.
- Commands: `help`, `whoami`, `projects`, `awards`, `tools`, `open <name>`, `cv`, `hire`, `sudo hire vonn`, `theme`, `sound`, `desktop`, `page`, `clear`. Up and down arrows recall history.
- `open <name>` opens a section or project: on the desktop, its window; in the page view, it scrolls there and expands the project.
- `sudo hire vonn` shows a joke password prompt, then the CV link, with confetti.
- An unknown command answers "not recognized, try help".
- Every answer is built from `src/content/`; nothing new is claimed. The joke lines (hire, sudo, unknown command) are the only new wording, and the owner approves them.

### Secrets

One list for both views, so progress carries over when the visitor switches. Saved on the device.

1. Ran a terminal command
2. `sudo hire vonn`
3. Popped 3 clouds or stars
4. 8-bit mode: clicked the photo 3 times (pixel sunglasses drop in)
5. Typed "vonn" anywhere outside a text field (confetti)
6. Lifted every trophy
7. Dug through the Recycle Bin (desktop)
8. Shook a window to tidy up, or used Tidy windows (desktop)

- Finding one shows a short "Achievement unlocked" toast with the count.
- Finding all 8 shows a final toast with a Download CV link and a big confetti burst.
- In the page view, the two desktop secrets are listed as "found in the desktop" hints. *Agent call: tells phone visitors there is more.*

### Sound

- Off by default and never on until the visitor turns it on (taskbar toggle in both views, or the `sound` command). The choice is saved on the device.
- Short square-wave blips made in the browser with Web Audio: clicks, window open, a fanfare for trophies and secrets, typing ticks. No audio files. *Agent call: nothing to download, nothing licensed.*

### Motion

The existing locked rules hold: pixel steps, each movement 0.5 s at most (except the sky, idle bobbing, typing and the cursor blink), nothing moves with reduced motion set, and nothing delays reading or the first paint (NFR-08). New movements: window open and close, minimize, the shake wobble, trophy hop, toast slide, cloud pop, confetti bursts. With reduced motion set: no confetti, windows appear and disappear without animation, and the toast appears without sliding.

### Accessibility (NFR-04)

- Desktop icons, window buttons, taskbar buttons and menu items are real buttons that work with a keyboard.
- Opening a window moves focus into it; closing it returns focus to what opened it. Escape closes the focused window or the menu.
- Dragging always has a non-drag alternative (WCAG 2.2, 2.5.7): maximize, Tidy windows, and the taskbar. Moving a window is never needed to reach content.
- Shake to tidy has the Tidy windows menu item as its non-gesture alternative.
- The terminal input has a label; its output is announced politely. Toasts are announced once.
- Easter eggs are extras; no content sits behind one.

### Speed (NFR-01)

- The page view is server-rendered as today. The desktop layer is a separate chunk loaded only in the desktop view, so phones never download it.
- The terminal, secrets and sound code load after the first paint.
- **Desktop budget** (owner, 2026-12-04): Lighthouse performance score at least 90 on desktop settings, enforced in Lighthouse CI next to the phone budget.
- **No new dependencies** (owner, 2026-12-04): window dragging, sound and confetti are hand-written, as on the board.

### Privacy (PRIV-01)

On-device storage grows from the theme to the theme, view, sound and secrets. None of it is sent anywhere. The privacy note says so.

### Content

- No new facts. The desktop and terminal read the same content files. The owner can still change everything by editing `src/content/` (CONT-01).
- New wording: the sticky note, the Recycle Bin jokes, the terminal joke lines, toast and secret names, and the shut-down screen. **The agent drafts it inside the PRD changes; the owner edits or approves it in `grill-spec` before anything is built** (owner, 2026-12-04).

## Proposed PRD changes (owner applies through `grill-spec`)

| ID | Change |
| --- | --- |
| SITE-01 | Amend: the page has two views of the same sections in the same order, page and desktop. Phones open the page view, bigger screens the desktop view, and the visitor can switch either way. The choice is remembered on the device. |
| SITE-04 (new) | Desktop view: icons, windows that open, focus, move, minimize, maximize and close; a taskbar and a menu; Recycle Bin and CV.txt; Tidy windows; every action works with a keyboard and without dragging. |
| WORK-04 | Amend: a project link opens that project: expanded in the page view, as its window in the desktop view. |
| MOTION-01 | Amend: the desktop opens with the intro window readable at once and the awards window opening after it, within 2 seconds. |
| MOTION-02 | Amend: clouds and stars can be popped; confetti also plays when a trophy is clicked and on `sudo hire vonn`. |
| MOTION-03 | Amend: window open, close, minimize and shake movements, each at most half a second. |
| AWARD-04 (new) | Trophy shelf: one trophy for each award, which reacts when clicked; every award fact stays visible without clicking. |
| PLAY-01 (new) | Terminal: the commands above, built from content files only. |
| PLAY-02 (new) | Secrets: 8 secrets, a counter, a final reward with the CV link, saved on the device. |
| PLAY-03 (new) | Sound: off by default, a visitor toggle, remembered on the device, no audio files. |
| PLAY-04 (new) | Easter eggs: popping the sky, 8-bit photo, typing "vonn", Recycle Bin, shut down. |
| PRIV-01 | Amend: the note lists the on-device storage (theme, view, sound, secrets). |
| NFR-01 | Amend: add desktop — Lighthouse performance score at least 90 on desktop settings, enforced by Lighthouse CI. |
| NFR-09 (new) | No new runtime dependencies for the desktop, sound or confetti. |

## Order of work

1. The owner approves this design.
2. The owner applies the PRD changes through `grill-spec`. The plan is made only from approved PRD IDs (AGENTS.md rule 1, `prd.md` rule), so planning waits for this step.
3. `plan` turns the approved IDs into plan 02 with tickets.

## Left to the builder

- Exact pixel art for the desktop icons, trophies and medal (original drawings, 12 by 12 grid as on the board).
- Default window sizes and positions, and how the Tools board fits a window (it may open maximized).
- Component boundaries and file layout, within `AGENTS.md` and the path-scoped rules.
- Toast timing, confetti amounts, and blip pitches, within the motion limits.
- Test split between Vitest and Playwright, within `testing.md`. Both views need E2E and axe coverage at phone and desktop widths, and Lighthouse CI must still pass on the phone page view.
