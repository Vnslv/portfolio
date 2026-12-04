# PRD 0.7.0 proposal: interactive redesign

Drafted by `grill-spec` on 2026-12-04 from the approved design [2026-12-04-interactive-redesign-design.md](2026-12-04-interactive-redesign-design.md). **The owner applies these blocks to `docs/PRD.md` by hand.** Status stays `Proposed` until the owner writes `Approved`. Text in "quotes" under *Wording* is agent-drafted and needs the owner's edit or approval (owner decision, 2026-12-04).

Decisions behind it (all owner, 2026-12-04): direction C; page first on phones, desktop first on bigger screens; both views interactive; hooks kept (terminal, secrets, trophy shelf, windows with shake to tidy, sound off by default, easter eggs); hooks cut (boot screen, screensaver, CRT scanlines); build approach 1; agent drafts wording, owner approves; desktop Lighthouse score at least 90 and LCP at most 2.5 s; no new dependencies; secrets kept until cleared, with a reset.

---

## Changed blocks (replace the existing block)

### SITE-01: Single page

**Statement:** The site is one English page, with these sections in order: intro, awards, work, tools, links. It shows them in two views: a page view and a desktop view.
**Acceptance:**
- The five sections are in that order in the page in both views, on phone and desktop.
- Every section can be reached by its own link.
- A screen narrower than 900 px opens the page view; a screen 900 px or wider opens the desktop view.
- The visitor can switch views both ways from either view. The choice is remembered on the visitor's device and sent nowhere.
- Without JavaScript, or when the desktop view fails to load, the visitor gets the page view.
**Status:** Proposed

### WORK-04: Project links

**Statement:** Each project and each section has its own `#link` on the page.
**Acceptance:**
- In the page view, a project link shows that project expanded, even when a filter would hide it.
- In the desktop view, a project link opens that project's window, and a section link opens that section's window.
- Opening a link never changes the remembered view.
- An unknown link shows the page normally.
**Status:** Proposed

### MOTION-01: Opening

**Statement:** Once per visit, windows open in sequence while the site stays visible: in the page view with a small startup box, in the desktop view as the windows pop into place.
**Acceptance:**
- The intro can be read and used from the start (SITE-02), and nothing has to be skipped.
- The opening finishes within 2 seconds.
- There is no boot screen or anything else in front of the content.
**Status:** Proposed

### MOTION-02: Background and confetti

**Statement:** A pixel sky drifts behind the windows, and its clouds and stars can be popped. Pixel confetti appears once per visit when the awards are first seen, when a trophy is clicked (AWARD-04), and for `sudo hire vonn` (PLAY-01).
**Acceptance:**
- The sky keeps moving; with reduced motion set, it is still and no confetti plays.
**Status:** Proposed

### MOTION-03: Interaction

**Statement:** Windows and rows slide in on scroll, projects and filters move, hovering gives feedback, mouse users see a retro cursor, and choosing a filter types a terminal line. In the desktop view, windows open, close, minimize and wobble when shaken.
**Acceptance:**
- Each movement lasts at most half a second, except the sky, idle bobbing, typing and the cursor blink.
- Filter results appear at once; assistive technology gets one plain announcement.
- Nothing depends on hover, the cursor, or a gesture.
**Status:** Proposed

### PRIV-01: Privacy note

**Statement:** A short privacy note says what Vercel Web Analytics and Sentry collect, and what the site keeps on the visitor's device.
**Acceptance:**
- It can be reached from the page.
- It matches what the live site sends.
- It lists what is kept on the device: theme, view, sound setting, and secrets found. None of it is sent anywhere.
- The site sets no analytics cookies.
**Status:** Proposed

### NFR-01: Page speed

**Statement:** On phones in the page view, and on desktop settings in the desktop view, Largest Contentful Paint is at most 2.5 seconds and the Lighthouse performance score is at least 90.
**Acceptance:**
- Lighthouse CI enforces all four numbers.
- Phones never download the desktop view's code unless the visitor switches to it.
**Status:** Proposed

---

## New blocks

### SITE-04: Desktop view

**Statement:** The desktop view shows the sections as windows on a pixel desktop called VonnOS, with icons, a taskbar and a menu.
**Acceptance:**
- Icons open Intro, Work, Awards, Toolbox, Links, Terminal, CV.txt and Recycle Bin.
- Windows open, come to the front, move by their title bar, minimize, maximize and close. A closed window's section stays in the page.
- On load, the intro window is open and readable; the awards window opens after it.
- The taskbar shows the menu, the switch to the page view, a button for each open window, the secrets count, the sound toggle, the theme toggle and a clock.
- The menu opens every app, tidies the windows, and shuts down to a goodbye screen with a Restart button.
- Shaking a window minimizes the others; "Tidy windows" in the menu does the same without a gesture.
- Every action works with a keyboard and without dragging.
- CV.txt shows a short summary built from the content files and the CV download (LINK-02).
- On a phone, windows open full width, one in front at a time.
- The look is original: no other operating system's name, logo or sounds.
- *Wording:* sticky note "Hi, I'm Vonn! Double-click an icon to open it, and drag windows around. 8 secrets are hidden here. In a hurry? View as page"; shut-down screen "Shutting down VonnOS... Thanks for stopping by." with a "Restart" button.
**Status:** Proposed

### AWARD-04: Trophy shelf

**Statement:** The awards section shows a pixel trophy for each award on a shelf: a cup for a champion placement, a medal for any other placement.
**Acceptance:**
- Clicking or tapping a trophy makes it hop, plays confetti (MOTION-02) and highlights that award.
- Every award fact (AWARD-01) stays visible without clicking.
- Each trophy has a text label with the hackathon and placement.
**Status:** Proposed

### PLAY-01: Terminal

**Statement:** A terminal answers typed commands: in the intro in the page view, and as the Terminal app in the desktop view.
**Acceptance:**
- It answers `help`, `whoami`, `projects`, `awards`, `tools`, `open <name>`, `cv`, `hire`, `sudo hire vonn`, `theme`, `sound`, `desktop`, `page` and `clear`. The up and down arrows recall earlier commands.
- Answers use only the content files, plus the approved lines below.
- `open <name>` opens a section or project as WORK-04 describes.
- The input has a label, and answers are announced to assistive technology.
- What the visitor types is never stored or sent anywhere.
- *Wording:* `hire` "Great choice. Make it official: sudo hire vonn"; `sudo hire vonn` "[sudo] password for recruiter: ********", then "Access granted. Opening CV..." with the CV link; unknown command "'<typed text>' is not recognized as a command. Try help."
**Status:** Proposed

### PLAY-02: Secrets

**Statement:** Eight secrets are hidden across the two views, with a counter of how many the visitor has found.
**Acceptance:**
- The secrets: ran a terminal command; ran `sudo hire vonn`; popped 3 clouds or stars; clicked the photo 3 times; typed "vonn" outside a text field; clicked every trophy; opened the Recycle Bin (desktop); tidied the windows by shaking or with the menu (desktop).
- Finding one shows a short message with the new count, announced once to assistive technology.
- Finding all eight shows a final message with the CV download.
- The list shows found secrets by name and unfound ones as hidden; in the page view the two desktop secrets show as hints.
- Found secrets are kept on the visitor's device until the visitor clears it or presses "Reset secrets", and are sent nowhere.
- No content is reachable only through a secret.
- *Wording:* message title "Achievement unlocked"; secret names "Hacker voice", "sudo hire vonn", "Cloud popper" (by night "Star popper"), "8-bit mode", "Name dropper", "Trophy hunter", "Dumpster diver", "Spring cleaning"; final message "All 8 secrets found! Thanks for exploring. Download my CV".
**Status:** Proposed

### PLAY-03: Sound

**Statement:** Short retro sound effects play for clicks, opening windows, typing, trophies and secrets, only when the visitor turns sound on.
**Acceptance:**
- Sound is off on the first visit and never turns on by itself.
- A sound toggle is in the taskbar in both views, and the `sound` command also switches it.
- The choice is remembered on the visitor's device and sent nowhere.
- The sounds are made in the browser; the site has no audio files.
**Status:** Proposed

### PLAY-04: Easter eggs

**Statement:** Small surprises reward visitors who explore.
**Acceptance:**
- Popping clouds or stars (MOTION-02), clicking the photo 3 times for an 8-bit look with pixel sunglasses, typing "vonn" for confetti, the Recycle Bin, and shutting down VonnOS (SITE-04) each do something.
- Each has a reduced-motion version without movement.
- *Wording:* Recycle Bin files "old_bugs.js", "sleep_schedule.txt", "logo_v7_final_FINAL.png", "tabs_vs_spaces.md"; opening one says "Can't restore <file name>: Vonn already fixed it."
**Status:** Proposed

### NFR-09: No new dependencies

**Statement:** The desktop view, terminal, secrets, sound and confetti add no runtime dependencies.
**Acceptance:**
- The runtime `dependencies` in `package.json` stay `next`, `react` and `react-dom`.
**Status:** Proposed

---

## Out Of Scope (replace the sentence)

Version 1 does not include: freelance services, a contact form, a blog, a database, sign-in, an admin page, other languages, a paid domain, a boot screen, a screensaver, scanline effects, or custom analytics events.

## Changelog row (add at the top of the table)

| 0.7.0 | 2026-12-04 | Interactive redesign: SITE-01, WORK-04, MOTION-01 to MOTION-03, PRIV-01 and NFR-01 changed; added SITE-04, AWARD-04, PLAY-01 to PLAY-04 and NFR-09; out of scope extended | @Vnslv |

Also set the PRD header to **Version:** 0.7.0.
