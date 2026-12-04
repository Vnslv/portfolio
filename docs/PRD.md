# portfolio Product Requirements (PRD)

**Version:** 0.7.1
**Owner:** @Vnslv

## Rules (read first)

1. This file is the **only source of truth** and holds **product requirements only**. Stack, design tokens, and how-to rules live in supporting docs that may only explain how to meet an ID here.
2. **Only the owner changes this file.** Agents propose changes through the `grill-spec` skill; a hook blocks agent edits.
3. **Conflicts stop work.** If a plan, ticket, doc, or code disagrees with this file, the agent stops and reports. It never picks a side.
4. **Precedence:** this PRD, then ADRs and standards (for *how* only), then plans and tickets.
5. Every requirement has a stable ID. IDs are never reused after removal.

## Requirement Format

Each requirement is a level-3 heading `ID: title`, followed by a statement, acceptance criteria, and a status (`Proposed`, `Approved`, `Built`, `Removed`).

`NFR-` IDs hold limits the owner decides: rate limits, API limits, spending caps, page-speed budget, concurrent-user target.

## Users And Roles

- **Visitor** (recruiter, hiring manager, teacher, peer): reads the public site. There are no accounts.
- **Owner:** updates content by editing files in the repository.

## Core Flows

1. A visitor lands on the intro, learns who the owner is, sees the awards, and scrolls to the work.
2. A visitor filters projects by role, opens one, and reads its details.
3. A visitor opens a shared project link and sees that project open.
4. A visitor opens the owner's GitHub or LinkedIn profile, or downloads the CV.

## Functional Requirements

### SITE-01: Single page

**Statement:** The site is one English page, with these sections in order: intro, awards, work, tools, links. It shows them in two views: a page view and a desktop view.
**Acceptance:**
- The five sections are in that order in the page in both views, on phone and desktop.
- Every section can be reached by its own link.
- A screen narrower than 900 px opens the page view; a screen 900 px or wider opens the desktop view.
- The visitor can switch views both ways from either view. The choice is remembered on the visitor's device and sent nowhere.
- Without JavaScript, or when the desktop view fails to load, the visitor gets the page view.
**Status:** Approved

### SITE-02: Intro

**Statement:** The intro leads with who the owner is, combining software development and project management.
**Acceptance:**
- It is the first content a visitor sees.
- It shows the owner's name and a one-line intro supplied by the owner.
- It shows the about text supplied by the owner; missing text is a labeled placeholder until launch.
**Status:** Approved

### SITE-03: About

**Statement:** The about section shows text supplied by the owner.
**Acceptance:**
- Only owner-supplied text is shown; missing text is a labeled placeholder until launch.
**Status:** Removed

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
**Status:** Approved

### THEME-01: Light and dark

**Statement:** The site follows the visitor's light or dark setting, and a toggle lets the visitor switch.
**Acceptance:**
- The first visit matches the visitor's device setting.
- The toggle works with a keyboard and says which theme it switches to.
- The choice is remembered on the visitor's device and sent nowhere.
- Both themes meet NFR-04.
**Status:** Approved

### WORK-01: Project list

**Statement:** The work section lists Alunsina, HeronPay, eHanda, Idiya, and UMak Kalinga in one list.
**Acceptance:**
- Each project appears once.
- Each shows its role label: project management for Alunsina, HeronPay, and eHanda; full-stack development and project management for Idiya; frontend development and project management for UMak Kalinga.
**Status:** Approved

### WORK-02: Role filter

**Statement:** A visitor can filter the list by software development or project management.
**Acceptance:**
- A project with both roles appears under both filters.
- The visitor can return to the full list.
**Status:** Approved

### WORK-03: Project details

**Statement:** Each project card expands in place to show the problem, what the owner did, the stack where supplied, and any links or images. In the desktop view, a project opens in its own window with the same details instead.
**Acceptance:**
- It can be opened and closed with a keyboard.
- Only owner-supplied or owner-checked facts are shown.
- In the desktop view, a project's window opens from its folder in the Work window, and from its `#link` (WORK-04).
**Status:** Approved

### WORK-04: Project links

**Statement:** Each project and each section has its own `#link` on the page.
**Acceptance:**
- In the page view, a project link shows that project expanded, even when a filter would hide it.
- In the desktop view, a project link opens that project's window, and a section link opens that section's window.
- Opening a link never changes the remembered view.
- An unknown link shows the page normally.
**Status:** Approved

### WORK-05: Credit

**Statement:** Each project shows the owner's role and the team size, and names no teammates.
**Acceptance:**
- Idiya is shown as a solo project: full-stack developer and project manager.
- No teammate's name appears in text or in images, except award images (AWARD-03).
**Status:** Approved

### WORK-06: Coming soon

**Statement:** A project whose content is not ready shows a visible "Coming soon" label.
**Acceptance:**
- Its name and role label are shown.
- It shows no invented content.
**Status:** Approved

### AWARD-01: Hackathon awards

**Statement:** An awards section before the work section lists the hackathon awards the owner's teams won or placed in.
**Acceptance:**
- Each award shows the hackathon, organizer, placement, date, project, the owner's role, and team size.
- Only owner-supplied facts are shown. Missing facts are left out, never invented.
- An award needs at least its hackathon name and placement to appear.
- With no award to show, the section is hidden.
**Status:** Approved

### AWARD-02: Award badge

**Statement:** A project on the site that won an award shows a short badge on its card, linking to that award.
**Acceptance:**
- The badge shows the hackathon and placement.
- The award's details are listed once, in the awards section.
**Status:** Approved

### AWARD-03: Award images

**Statement:** Awards are shown with images the owner supplies as proof. There are no outside proof links.
**Acceptance:**
- Every image has a text description.
- Names and people in an award image appear only where the owner confirms they agreed to be in the portfolio.
- Contact details or ID numbers in an image are hidden before publishing.
- An award without an image still appears.
**Status:** Approved

### AWARD-04: Trophy shelf

**Statement:** The awards section shows a pixel trophy for each award on a shelf: a cup for a champion placement, a medal for any other placement.
**Acceptance:**
- Clicking or tapping a trophy makes it hop, plays confetti (MOTION-02) and highlights that award.
- Every award fact (AWARD-01) stays visible without clicking.
- Each trophy has a text label with the hackathon and placement.
**Status:** Approved

### LINK-01: Profiles

**Statement:** The links section links to the owner's GitHub and LinkedIn profiles.
**Acceptance:**
- Both links open the owner's profiles.
**Status:** Approved

### LINK-02: CV download

**Statement:** A visitor can download the owner's CV through a Google Drive link. The CV contains full contact details.
**Acceptance:**
- It can be downloaded without signing in.
- The CV file is never committed to the repository.
- The link can be changed by editing one content file.
**Status:** Approved

### MOTION-01: Opening

**Statement:** Once per visit, windows open in sequence while the site stays visible: in the page view with a small startup box, in the desktop view as the windows pop into place.
**Acceptance:**
- The intro can be read and used from the start (SITE-02), and nothing has to be skipped.
- The opening finishes within 2 seconds.
- There is no boot screen or anything else in front of the content.
**Status:** Approved

### MOTION-02: Background and confetti

**Statement:** A pixel sky drifts behind the windows, and its clouds and stars can be popped. Pixel confetti appears once per visit when the awards are first seen, when a trophy is clicked (AWARD-04), and for `sudo hire vonn` (PLAY-01).
**Acceptance:**
- The sky keeps moving; with reduced motion set, it is still and no confetti plays.
**Status:** Approved

### MOTION-03: Interaction

**Statement:** Windows and rows slide in on scroll, projects and filters move, hovering gives feedback, mouse users see a retro cursor, and choosing a filter types a terminal line. In the desktop view, windows open, close, minimize and wobble when shaken.
**Acceptance:**
- Each movement lasts at most half a second, except the sky, idle bobbing, typing and the cursor blink.
- Filter results appear at once; assistive technology gets one plain announcement.
- Nothing depends on hover, the cursor, or a gesture.
**Status:** Approved

### TOOL-01: Tools board

**Statement:** A tools section shows the owner's languages and tools as pieces on a playful pixel board.
**Acceptance:**
- Each tool shows its name as text and its group.
- A piece reacts to hover, tap and keyboard focus; nothing depends on hover.
- Only tools the owner supplied are shown, and the owner can change them in one content file.
- Pieces keep bobbing; with reduced motion set, they are still.
- It meets NFR-01, NFR-04 and NFR-08.
**Status:** Approved

### PLAY-01: Terminal

**Statement:** A terminal answers typed commands: in the intro in the page view, and as the Terminal app in the desktop view.
**Acceptance:**
- It answers `help`, `whoami`, `projects`, `awards`, `tools`, `open <name>`, `cv`, `hire`, `sudo hire vonn`, `theme`, `sound`, `desktop`, `page` and `clear`. The up and down arrows recall earlier commands.
- Answers use only the content files, plus the approved lines below.
- `open <name>` opens a section or project as WORK-04 describes.
- The input has a label, and answers are announced to assistive technology.
- What the visitor types is never stored or sent anywhere.
- *Wording:* `hire` "Great choice. Make it official: sudo hire vonn"; `sudo hire vonn` "[sudo] password for recruiter: ********", then "Access granted. Opening CV..." with the CV link; unknown command "'<typed text>' is not recognized as a command. Try help."
**Status:** Approved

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
**Status:** Approved

### PLAY-03: Sound

**Statement:** Short retro sound effects play for clicks, opening windows, typing, trophies and secrets, only when the visitor turns sound on.
**Acceptance:**
- Sound is off on the first visit and never turns on by itself.
- A sound toggle is in the taskbar in both views, and the `sound` command also switches it.
- The choice is remembered on the visitor's device and sent nowhere.
- The sounds are made in the browser; the site has no audio files.
**Status:** Approved

### PLAY-04: Easter eggs

**Statement:** Small surprises reward visitors who explore.
**Acceptance:**
- Popping clouds or stars (MOTION-02), clicking the photo 3 times for an 8-bit look with pixel sunglasses, typing "vonn" for confetti, the Recycle Bin, and shutting down VonnOS (SITE-04) each do something.
- Each has a reduced-motion version without movement.
- *Wording:* Recycle Bin files "old_bugs.js", "sleep_schedule.txt", "logo_v7_final_FINAL.png", "tabs_vs_spaces.md"; opening one says "Can't restore <file name>: Vonn already fixed it."
**Status:** Approved

### CONT-01: File-based content

**Statement:** The owner updates all text, projects, and links by editing files in the repository.
**Acceptance:**
- Adding or changing a project needs no change to page code.
**Status:** Approved

### PRIV-01: Privacy note

**Statement:** A short privacy note says what Vercel Web Analytics and Sentry collect, and what the site keeps on the visitor's device.
**Acceptance:**
- It can be reached from the page.
- It matches what the live site sends.
- It lists what is kept on the device: theme, view, sound setting, and secrets found. None of it is sent anywhere.
- The site sets no analytics cookies.
**Status:** Approved

## Non-Functional Requirements

### NFR-01: Page speed

**Statement:** On phones in the page view, and on desktop settings in the desktop view, Largest Contentful Paint is at most 2.5 seconds and the Lighthouse performance score is at least 90.
**Acceptance:**
- Lighthouse CI enforces all four numbers.
- Phones never download the desktop view's code unless the visitor switches to it.
**Status:** Approved

### NFR-02: Concurrent visitors

**Statement:** The site serves 50 concurrent visitors.
**Acceptance:**
- A load test at 50 concurrent visitors on a preview deploy finishes with no failed requests.
**Status:** Approved

### NFR-03: Spending cap

**Statement:** Running the site costs 0 per month. Any paid service needs the owner's approval first.
**Acceptance:**
- Vercel, Vercel Web Analytics, and Sentry are on free plans with no payment enabled.
**Status:** Approved

### NFR-04: Accessibility

**Statement:** The site meets WCAG 2.2 AA, except 2.2.2 (Pause, Stop, Hide) for background and Tools motion.
**Acceptance:**
- Automated checks report no violations.
- A manual keyboard pass reaches and operates every control.
**Status:** Approved

### NFR-05: Error logging

**Statement:** Errors are reported to Sentry.
**Acceptance:**
- A test error from the preview deploy appears in Sentry.
- Reports contain no secrets.
**Status:** Approved

### NFR-06: Visit counts

**Statement:** Visits are counted with Vercel Web Analytics.
**Acceptance:**
- A visit to the live site appears in the dashboard.
- The page works normally when analytics is paused or blocked.
**Status:** Approved

### NFR-07: Non-commercial hosting

**Statement:** The site is hosted on Vercel's free plan and stays within its non-commercial terms.
**Acceptance:**
- The site offers no services for sale.
**Status:** Approved

### NFR-08: Motion limits

**Statement:** Motion never gets in the way of reading, speed, or accessibility.
**Acceptance:**
- With reduced motion set on the device, nothing moves by default.
- All content is visible without JavaScript and before any animation.
- NFR-01 and NFR-04 still hold with motion on.
**Status:** Approved

### NFR-09: No new dependencies

**Statement:** The desktop view, terminal, secrets, sound and confetti add no runtime dependencies.
**Acceptance:**
- The runtime `dependencies` in `package.json` stay `next`, `react` and `react-dom`.
**Status:** Approved

## Out Of Scope

Version 1 does not include: freelance services, a contact form, a blog, a database, sign-in, an admin page, other languages, a paid domain, a boot screen, a screensaver, scanline effects, or custom analytics events.

## Changelog

| Version | Date | Change | Approved by |
| --- | --- | --- | --- |
| 0.7.1 | 2026-12-04 | WORK-03: project window in the desktop view | @Vnslv |
| 0.7.0 | 2026-12-04 | Interactive redesign: SITE-01, WORK-04, MOTION-01 to MOTION-03, PRIV-01 and NFR-01 changed; added SITE-04, AWARD-04, PLAY-01 to PLAY-04 and NFR-09; out of scope extended | @Vnslv |
| 0.6.0 | 2026-11-26 | Added MOTION-01 to MOTION-03, TOOL-01 and NFR-08; SITE-01 adds tools; NFR-04 motion exception | @Vnslv |
| 0.5.2 | 2026-11-26 | About text moved to the intro: SITE-01, SITE-02; SITE-03 removed | @Vnslv |
| 0.5.1 | 2026-11-26 | WORK-01: role labels for Idiya and UMak Kalinga | @Vnslv |
| 0.5.0 | 2026-11-25 | Taskvane renamed Idiya; WORK-03: outcome removed, stack added | @Vnslv |
| 0.4.0 | 2026-11-24 | WORK-01: UMak Kalinga role; AWARD-01: placements | @Vnslv |
| 0.3.0 | 2026-11-24 | Added THEME-01 | @Vnslv |
| 0.2.0 | 2026-11-24 | Version 1 requirements from grill-spec | @Vnslv |
| 0.1.0 | 2026-11-24 | Template created | @Vnslv |

