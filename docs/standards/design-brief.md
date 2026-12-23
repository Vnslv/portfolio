# Design Brief

**Status:** Locked 2026-11-24 by the owner: direction B, File explorer. Changed by the owner 2026-11-25: see [first-look.md](../design/first-look.md). Extended by the owner 2026-12-04 for the desktop view and playground (PRD 0.7.0): direction A, Sky. Polished by the owner 2026-12-23 (polish round 1, [board](../design/polish-round-1/index.html)): the changes are marked "polish round 1" below.

This file holds *how* the product looks: tokens and visual rules. It never adds requirements; the PRD does.

## Tokens

| Token | Use | Light | Dark |
| --- | --- | --- | --- |
| `--desk` | desktop background, top of the sky | `#8fb8ee` | `#0c1030` |
| `--desk2` | desktop background, bottom of the sky | `#c9dcf7` | `#1b1440` |
| `--face` | window and button face | `#d6dfec` | `#222a47` |
| `--field` | sunken lists and fields | `#fafcff` | `#161c33` |
| `--text` | main text | `#141c2b` | `#eef2ff` |
| `--muted` | secondary text | `#3d4a61` | `#b9c3de` |
| `--hi` | bevel highlight | `#ffffff` | `#4a5680` |
| `--lo` | bevel shadow, rules | `#7f8ea8` | `#6c7aa8` |
| `--edge` | outer edge | `#1c2a44` | `#060917` |
| `--title` | title bar start, current section | `#1c4587` | `#26337d` |
| `--title2` | title bar end | `#2b69b0` | `#3b4ba3` |
| `--titleText` | title bar text | `#ffffff` | `#ffffff` |
| `--link` | links | `#1c4587` | `#b9c9ff` |
| `--badge` | award badge | `#b7f0d0` | `#7fe0b0` |
| `--badgeText` | award badge text | `#08351f` | `#08351f` |

- **Background:** light, a sky gradient with a few pixel clouds (`#ffffff`, `#f4f8ff`); dark, a night gradient with pixel stars (`#ffffff`, `#cdb4ff`, `#7f8cc9`). Drawn in CSS, no image file (owner, 2026-11-26).
- **Type:** the owner's name and window titles Pixelify Sans (500, 700) with IBM Plex Sans as fallback; award and project names IBM Plex Sans 700, because the pixel "C" reads as "O" (owner, 2026-11-25); text IBM Plex Sans (400, 700). Sizes: 14 status and tags, 15 card details, 16 text, 18 lead and title bars, 19 item headings, 30 to 52 name (fluid).
- **Radius:** 0 everywhere.
- **Bevel:** 2 px, `--hi` top and left, `--edge` bottom and right, with a 1 px `--lo` inner shadow. Pressed and sunken elements reverse it.
- **Spacing:** 16 px page edge and gaps on phone; 28 px page edge and 20 px column gap on desktop. 16 px inside windows.
- **Controls:** at least 44 px high.

## Motion (owner, locked 2026-11-26)

Approved in [motion-board.html](../design/motion-board.html) and [tools-board.html](../design/tools-board.html), with these changes from the boards:
- No "Pause motion" control anywhere (owner; PRD NFR-04 exception).
- The sky: drifting clouds by day, drifting stars by night (owner).
- The cursor is an original retro pixel arrow with no sparkles; hover effects are short; the filter types a terminal line.
- Movement is noticeable and quick: at most 0.5 s, except the sky, idle bobbing, typing and the cursor blink. Pixel-style steps, no smooth easing.
- Tools: a winding pixel path from Start to Finish; each tool its brand's unaltered logo in black where the brand's own rules allow it, otherwise a black two-letter tile (owner, 2026-11-26, option C2), with its name as text, colored by group; pieces bob and hop on hover, tap and focus; arrow keys move between pieces.
- Nothing moves with reduced motion set. Motion never delays reading or the first paint.

### Tools board values (lead, 2026-11-26)

The approved values of [tools-board.html](../design/tools-board.html), for the Tools board only.

| Token | Use | Light | Dark |
| --- | --- | --- | --- |
| `--t1` | tile, Languages | `#bfe3c6` | `#2c5a45` |
| `--t2` | tile, Frontend and mobile | `#f7e3a8` | `#6a5726` |
| `--t3` | tile, Backend and data | `#f3c6cf` | `#6b3344` |
| `--t4` | tile, Project management | `#c9c6f2` | `#433f86` |
| `--path` | Start and Finish tiles | `#eadfc4` | `#2c3354` |
| `--chip` | chip behind a logo or letter tile | `#ffffff` | `#ffffff` |
| `--mark` | letter tiles (the logos are black in their file) | `#000000` | `#000000` |

- **Tiles:** at least 104 px high, with a 2 px inner highlight of white at 25%. 7 columns; 5 at 760 px and below; 3 at 560 px and below.
- **Marks:** 40 px, on a 48 px chip. Logos are the symbols in `public/images/tools.svg`, unaltered. A two-letter tile is a 20 by 20 bitmap.
- **Type:** name 14 (13 at 330 px and below), piece number and group 12, Start and Finish 16, credit line 14 in `--muted`.
- **Changes from the board:** piece numbers show at every width and at full strength (AA contrast); the key gives each group its numbers; tile colors change at once, without the board's 0.12 s fade (it left text on the old color after a theme switch); the focus outline takes the tile's text color.

## Desktop view and playground (owner, locked 2026-12-04)

Requirements: PRD 0.7.0 (SITE-01, SITE-04, AWARD-04, PLAY-01 to PLAY-04). Direction A, Sky: the tokens above, unchanged. Approved in [board-A-redesign.html](../design/board-A-redesign.html).

| Token | Use | Light | Dark |
| --- | --- | --- | --- |
| `--term` | terminal, typed line and toast background | `#0e1424` | `#0e1424` |
| `--termText` | terminal text and toast title | `#b7f0d0` | `#b7f0d0` |
| `--note` | sticky note paper | `#fff6a8` | `#fff6a8` |
| `--noteText` | sticky note text and edge | `#3a2f00` | `#3a2f00` |
| `--plank` | shelf wood, light and dark grain | `#8a5a2b`, `#7a4e24` | same |
| `--gold` | trophy and medal metal, highlight and shade | `#ffd84a`, `#d99a1e` | same |

- **Desktop:** the sky background fills the screen above a 42 to 44 px taskbar. Icons run down the left edge, 86 px wide, a 38 to 40 px 12 by 12 pixel drawing over a white label with a 1 px black outline in eight directions, on a plate of `--edge` at 70% so it keeps AA contrast over a cloud (polish round 1). A selected icon gets a `--title` tint at 50% and a dotted white edge, and its label loses the plate. The copyright line sits at the bottom left on the same plate, white 13 px, with no bevel (polish round 1).
- **Windows (desktop):** the existing bevel, plus a 6 px offset shadow of black at 22%. Title bar buttons are 22 to 26 px bevelled squares labelled _ , □ , ×, each with an accessible name. An inactive window's title bar desaturates. Status bar 12 to 13 px in `--muted`. On load, Intro.exe at the left after the icons, the Trophy cabinet to its right and lower, overlapping its edge by at most 40 px; Intro.exe stays in front so the intro reads in full. From 1320 px wide the pair is centred on the desk (polish round 1).
- **Sticky note:** 220 px, top right, rotated 1.5°, 2 px `--noteText` edge, 4 px shadow of black at 30%. Hidden below 640 px.
- **Taskbar (desktop):** `--face`, 2 px `--hi` top edge. From the left: VonnOS button (Pixelify Sans 700, the Intro icon), View as page (`--badge` fill, `--badgeText`), one button per open window (current one pressed), then a sunken tray with the trophy and count, sound, theme and clock. The trophy and count is a button that opens the secrets list just above the bar, pressed while it is open (polish round 1).
- **VonnOS menu:** 230 to 240 px above the VonnOS button, a 28 to 30 px vertical strip in the title gradient reading "VonnOS 26", rows of at least 40 px with 20 to 24 px icons; the hovered or focused row takes the title colors.
- **Trophy shelf:** three columns (captions break between words, never inside one; polish round 1), each a 54 to 64 px trophy or medal, placement in Pixelify Sans 700 and the hackathon in 12 to 13 px `--muted`; under them a 12 to 14 px plank in `--plank` with a lighter top and darker bottom edge. The chosen trophy's placement takes the badge colors.
- **Terminal:** `--term` with `--termText`, IBM Plex Mono 600 to 700 at 13 to 14 px, echoed commands in white. Page view on phones: one line, "C:\VONN> _" with "type help", growing once the visitor types.
- **Achievement toast:** top centre, `--term` with a 2 px `--termText` edge and a 4 px shadow; trophy at left, title in Pixelify Sans in `--termText`, count at right in mono `--gold`.
- **Secrets button (page view):** bottom right above the taskbar, a bevelled button "Secrets n/8" that opens the list. Below 640 px it shows only a trophy and "n/8", its name still "Secrets n/8" (polish round 1). Not shown in the desktop view, where the tray opens the list (polish round 1).
- **Goodbye screen:** black, Pixelify Sans 500 at 22 px in `#ffb347`, with a Restart button.
- **Confetti:** square pixels of 4 and 6 px in `--gold`, `--badge`, `--title2`, `#ff6b8b` and white, falling with gravity; none with reduced motion set.

## Rules

- Design values come only from these tokens. No ad-hoc colors, radii, or shadows.
- Page view: one scrolling page of fixed windows. No dragging, and no minimize, maximize, or close buttons. Desktop view (SITE-04): windows move by their title bar and have minimize, maximize and close buttons; see "Desktop view" below.
- From 900 px wide: one centered column of at most 1040 px with no folder tree, projects are rows, and the taskbar shows every section with its icon, the current one in the title colors, and the theme toggle. Below 640 px the taskbar has a Menu button and the current section's name, which shortens with an ellipsis when space is tight; from 640 px the section buttons replace the Menu (owner, 2026-11-25; Menu dropped from 640 px for the sound toggle, owner, 2026-12-04). The sound toggle sits just left of the theme toggle (PLAY-03).
- The theme toggle sits at the right of the taskbar and names the theme it switches to.
- Below 640 px, award photos are 120 px wide beside their text and the profile photo is 108 by 120 px, to keep NFR-01 (owner, 2026-11-25). An award photo opens its full image. From 640 px the profile photo sits level with the name, at the top of the intro (polish round 1).
- Headings keep real capitalization (eHanda, HeronPay, UMak Kalinga).
- Icons are original 8 by 8 pixel drawings; desktop icons, trophies and the medal are original 12 by 12 drawings. No operating system logos, icons, or artwork.
- Content is readable without JavaScript. Image space is reserved before images load.
- Respect `prefers-reduced-motion` and keyboard access in every interactive component. Focus is always visible.
- Text contrast meets WCAG AA in both themes. In the dark theme the bevel alone is faint, so controls must also have a text label.
- Text on translucent surfaces keeps WCAG AA contrast in both themes.

## Reference

- Build from: [board-b.html](../design/board-b.html). All directions: [board.html](../design/board.html). Board: <https://claude.ai/artifact/31F9qe9cVb1ksfscPveb6v> (private).
- Flow, wireframes, and states: [first-look.md](../design/first-look.md).
- Redesign (PRD 0.7.0): build from [board-A-redesign.html](../design/board-A-redesign.html). All three looks: [board-redesign.src.html](../design/board-redesign.src.html). Board: <https://claude.ai/artifact/CjR4i542WYBxdewB21c8Yp> (private). Design: [2026-12-04-interactive-redesign-design.md](../design/2026-12-04-interactive-redesign-design.md). Architecture: [ADR 0002](../adr/0002-desktop-layer.md).
- The board is plain CSS with container queries. The build may use other tooling but must match it.
