# First Look

Flow and wireframes before styling. Requirements: `docs/PRD.md` 0.5.0. Text in `<angle brackets>` is a labeled placeholder.

## Decisions

### Round 1 (2026-11-24)

- Phone and desktop get equal weight (owner).
- Responsive 90s desktop retro style (owner). Original artwork, no logos (agent proposal).
- References picked by the agent (owner).
- Pixel parity check and legal footer: yes. Wide-screen frames: no (owner). (Parity later dropped by the owner, 2026-12-01.)

### Round 2 (2026-11-24)

- Fixed windows on a scrolling page; Download CV in intro and links; owner photo in the intro; structure approved (owner).
- No fake minimize or close buttons, since windows are fixed (agent call).

### Round 3 (2026-11-24)

- Direction B, File explorer, whole (owner).
- Follow the visitor's light or dark setting, plus a toggle (owner). Needs a PRD requirement before planning.
- Desktop: folder tree and a slim taskbar with the current section. Phone and tablet: Menu taskbar (owner).
- Theme toggle sits at the right of the taskbar (agent proposal).

### Lock (2026-11-24)

- Direction B locked at phone, tablet, and desktop widths in both themes (owner).
- Theme toggle stays at the right of the taskbar (owner). PRD 0.3.0 adds THEME-01.
- Heading font changed to Pixelify Sans so names keep their capitalization (owner).
- No ADR for the look: it can be changed later through the tokens.

### Change After Lock (2026-11-25)

- Projects show no outcome; an opened card shows the stack where supplied (owner, PRD 0.5.0).
- Taskvane is now Idiya (owner). The wireframes below are updated.
- The intro strip reads "Frontend developer, project manager" (owner).
- Award and project names use the bold text font (owner).
- On phones, award photos sit small beside their text and the profile photo is 108 by 120 px, to keep NFR-01; award photos open full size (owner). The phone wireframe below shows the earlier full width.

- A failed profile photo shows its description (owner, 2026-11-25).

### Change After Lock (2026-11-25, T11)

- From 900 px the folder tree is removed and its links move into the taskbar, with icons (owner).
- The Copy link button is removed (owner).

### Change After Lock (2026-11-25, T12)

- The intro strip reads "Full-stack developer, project manager"; Work is shown as Projects, and the button reads "See my projects" (owner). The wireframes below keep the earlier words.

### Change After Lock (2026-11-26, T13)

- The About text is in Welcome; the About window and the intro strip are removed, and Links takes the full width (owner, PRD 0.5.2). The palette and background are the sky theme, mock A2 (owner); tokens are in the design brief. The wireframes below keep the earlier layout.

### For The Plan Gate

- Pixel parity (owner chose it): Playwright screenshots of `docs/design/board-b.html` and the build at 390, 768, and 1280 px, both themes, structure matching within 8 px. Dropped by the owner on 2026-12-01 (real content against placeholders; see the T09 ticket).

## App Flow

```mermaid
flowchart TD
  entry([ENTRY: open site]) --> intro[Intro SITE-02]
  shared([ENTRY: shared project link]) -->|WORK-04| details
  intro -->|scroll or taskbar| awards[Awards AWARD-01]
  awards -->|scroll or taskbar| work[Work WORK-01]
  work -->|choose role| filtered[Filtered list WORK-02]
  filtered -->|show all| work
  work -->|open card| details[Project details WORK-03]
  filtered -->|open card| details
  details -->|close| work
  details -->|award badge AWARD-02| awards
  work -->|scroll or taskbar| about[About SITE-03]
  about -->|scroll or taskbar| links[Links]
  links -->|open| profiles([GOAL: GitHub or LinkedIn LINK-01])
  links -->|download| cv([GOAL: CV LINK-02])
  links -->|scroll| footer[Footer: privacy note PRIV-01]
```

## Desktop (about 1280 px)

The page scrolls normally. Each section is one window on a desktop background. The taskbar stays at the bottom as section navigation.

```text
+--------------------------------------------------------------------------------------------------+
| (desktop background)                                                                             |
|  +-[ Welcome ]-------------------------------------------------------------------------- _ [] x-+ |
|  |  +-----------+   <Name>                                                                      | |
|  |  | <portrait |   <One-line intro: software development and project management>               | |
|  |  |  or icon> |   [ See my work ]   [ Download CV ]                                           | |
|  |  +-----------+                                                                               | |
|  +-[ Frontend developer, project manager ]------------------------------------------------------+ |
|                                                                                                  |
|  +-[ Awards ]--------------------------------------------------------------------------- _ [] x-+ |
|  |  +--------------------+  <Placement>, <Hackathon>                                            | |
|  |  | <award image>      |  <Organizer>, <date>                                                 | |
|  |  |                    |  Project: <project>   My role: <role>   Team of <n>                  | |
|  |  +--------------------+                                                                      | |
|  +-[ <n> awards ]-------------------------------------------------------------------------------+ |
|                                                                                                  |
|  +-[ Work ]----------------------------------------------------------------------------- _ [] x-+ |
|  |  Show: (o) All  ( ) Software development  ( ) Project management                             | |
|  |  +--------------------------------------+  +--------------------------------------+          | |
|  |  | [+] Idiya                            |  | [+] Alunsina                         |          | |
|  |  |     Development, project management  |  |     Project management               |          | |
|  |  |     Solo project                     |  |     Team of <n>   [* <award badge>]  |          | |
|  |  +--------------------------------------+  +--------------------------------------+          | |
|  |  +--------------------------------------+  +--------------------------------------+          | |
|  |  | [+] UMak Kalinga                     |  |     HeronPay          [ Coming soon ]|          | |
|  |  |     Project management  Team of <n>  |  |     Project management               |          | |
|  |  +--------------------------------------+  +--------------------------------------+          | |
|  |  +--------------------------------------+                                                    | |
|  |  |     eHanda            [ Coming soon ]|                                                    | |
|  |  |     Project management               |                                                    | |
|  |  +--------------------------------------+                                                    | |
|  +-[ 5 projects ]-------------------------------------------------------------------------------+ |
|                                                                                                  |
|  +-[ About ]-------------------------------------+  +-[ Links ]--------------------------------+ |
|  |  <About text from the owner>                  |  |  [icon] GitHub                           | |
|  |                                               |  |  [icon] LinkedIn                         | |
|  |                                               |  |  [icon] Download CV                      | |
|  +-----------------------------------------------+  +------------------------------------------+ |
|  Footer: (c) <year> <Name>    Privacy note                                                       |
+--------------------------------------------------------------------------------------------------+
| [Menu] | Welcome | Awards | Work | About | Links |                                               |
+--------------------------------------------------------------------------------------------------+
```

Open project (pushes the cards below it down, full width of the window):

```text
|  +--------------------------------------------------------------------------------------------+  |
|  | [-] Idiya                                                                                   |  |
|  |     Full-stack developer and project manager, solo project                                 |  |
|  |     Problem:  <owner-checked text>                                                          |  |
|  |     What I did: <owner-checked text>                                                        |  |
|  |     Stack:    <where supplied>                                                              |  |
|  |     <image>   <image>       [ Link: <label> ]                                               |  |
|  +--------------------------------------------------------------------------------------------+  |
```

## Phone (about 390 px)

Windows become full-width panels. The taskbar keeps one Menu button and the current section name.

```text
+--------------------------------------+
| [ Welcome ]----------------- _ [] x  |
|  <portrait or icon>                  |
|  <Name>                              |
|  <One-line intro>                    |
|  [ See my work     ]                 |
|  [ Download CV     ]                 |
+--------------------------------------+
| [ Awards ]------------------ _ [] x  |
|  <award image, full width>           |
|  <Placement>, <Hackathon>            |
|  <Organizer>, <date>                 |
|  Project: <project>                  |
|  My role: <role>, team of <n>        |
+--------------------------------------+
| [ Work ]-------------------- _ [] x  |
|  Show: [ All                  v ]    |
|  +--------------------------------+  |
|  | [+] Idiya                      |  |
|  |  Development, project mgmt     |  |
|  |  Solo project                  |  |
|  +--------------------------------+  |
|  | [+] Alunsina  [* <badge>]      |  |
|  |  Project management            |  |
|  +--------------------------------+  |
|  |     HeronPay   [ Coming soon ] |  |
|  +--------------------------------+  |
|  ...                                 |
+--------------------------------------+
| [ About ]------------------- _ [] x  |
|  <About text>                        |
+--------------------------------------+
| [ Links ]------------------- _ [] x  |
|  [ GitHub          ]                 |
|  [ LinkedIn        ]                 |
|  [ Download CV     ]                 |
+--------------------------------------+
| (c) <year> <Name>   Privacy note     |
+--------------------------------------+
| [Menu]   Work                        |
+--------------------------------------+
```

## Components And States

The page is built ahead of time, so sections have no loading state of their own; only images load.

| Section | Components | Loading | Empty | Error |
| --- | --- | --- | --- | --- |
| Intro | Title bar, name, one-line intro, two buttons | Space kept for the portrait | Labeled placeholder until launch | Missing image shows the icon |
| Awards | Award rows, images | Space kept per image | Section hidden (AWARD-01) | Failed image shows its text description |
| Work | Role filter, cards, badge | Space kept per image | Not expected; both roles have a project | Unknown #link shows the page normally (WORK-04) |
| Project | Problem, what I did, stack where supplied, links, images | As above | "Coming soon" (WORK-06) | Failed image shows its text description |
| About | Text | None | Labeled placeholder until launch | None |
| Links | GitHub, LinkedIn, CV | None | Labeled placeholder until launch | A broken Drive link is Google's page, outside the site |
| Footer | Copyright line, privacy note | None | None | None |
| Not found | Retro message window with a link home | None | None | This is the error state for wrong addresses |

---

# Redesign: PRD 0.7.0 (2026-12-04)

Approved design: [2026-12-04-interactive-redesign-design.md](2026-12-04-interactive-redesign-design.md). Requirements: `docs/PRD.md` 0.7.0. The sections above stay the record of version 1.

## Redesign Decisions

### Round 1 (2026-12-04)

- Screens, platforms and tone come from PRD 0.7.0 and the approved design: desktop view at 900 px and wider, page view below; same 90s retro style (owner).
- Options already on record, not reopened: legal footer yes; wide-screen frames no; pixel parity dropped (owner, 2026-12-01).

### Round 2: structure check (2026-12-04)

- PRD conflict found: WORK-03 "expands in place" against WORK-04 "opens that project's window". Owner chose folders that open project windows on the desktop; WORK-03 amendment proposed for the owner to apply (owner).
- Phone terminal: a one-line prompt in the intro that grows once the visitor types, so the awards stay near the top (owner).
- Structure confirmed as wireframed above (owner).

### Round 3: look (2026-12-04)

- Board: [board-redesign.src.html](board-redesign.src.html), published privately. Directions A Sky, B Grape dither, C Phosphor outline (agent recommended B).
- Owner picked **A, Sky**: today's locked colours and bevels carried onto the desktop. No mixes, no per-screen changes asked (owner).

## Redesign App Flow

```mermaid
flowchart TD
  entry([ENTRY: open site]) --> width{Saved view, else width}
  shared([ENTRY: shared #link]) --> width
  width -->|900 px or wider| paint[First paint: page layout]
  width -->|narrower| page[Page view: playground SITE-01]
  paint -->|desktop layer ready| desk[Desktop: Intro.exe + Awards open SITE-04]
  paint -->|layer fails| page
  desk -->|double-click icon, menu, taskbar| win[Section window]
  desk -->|#project link WORK-04| pwin[Project window]
  win -->|Work: open folder| pwin
  desk -->|Terminal icon| term[Terminal PLAY-01]
  term -->|open name| win
  term -->|sudo hire vonn| cv([GOAL: CV LINK-02])
  desk -->|Awards: click trophy AWARD-04| confetti[Trophy hops, confetti]
  desk -->|Recycle Bin, shake, menu| secret[Secret found toast PLAY-02]
  desk -->|menu: Shut down| off[Goodbye screen] -->|Restart| desk
  desk -->|View as page| page
  page -->|Try the desktop| desk
  page -->|intro terminal| term
  page -->|scroll| shelf[Trophy shelf + award list]
  page -->|scroll| work[Work list WORK-01 to WORK-03]
  win --> profiles([GOAL: GitHub or LinkedIn LINK-01])
  win --> cv
  page --> profiles
  page --> cv
```

## Redesign Desktop View (about 1280 px)

On load: Intro.exe readable at once, Awards opens just after. Closed windows stay in the page, hidden.

```text
+--------------------------------------------------------------------------------------------------+
| (sky: drifting clouds by day, stars by night; each can be popped)                                |
| [exe]   +-[ Intro.exe ]--------------------------------- _ [] x-+          +-------------------+ |
| Intro   | +--------+  Vonn Salve                                |          | Hi, I'm Vonn!     | |
|         | | photo  |  Full-stack developer and project manager  |          | Double-click an   | |
| [dir]   | +--------+                                            |          | icon... 8 secrets || |
| Work    | <about text>                                          |          | [View as page]    | |
|         | [See my work] [Download CV] [GitHub] [LinkedIn]       |          +-------------------+ |
| [cup]   | In a hurry? [View as page]                            |                                |
| Awards  +-------------------------------------------------------+                                |
|           +-[ Trophy cabinet ]-------------------------------- _ [] x-+                          |
| [box]     |    [cup]          [cup]           [medal]                 |                          |
| Toolbox   |   Champion       Champion         Top 30                  |                          |
|           |  =========================================  (shelf)      |                          |
| [link]    |  Champion, Blockchain Campus Conference 2026 ...          |                          |
| Links     |  Champion, UMak CCIS Infotechnolympics ...                |                          |
|           |  Top 30, eGovPH Hackathon 2026 ...                        |                          |
| [term]    +-----------------------------------------------------------+                          |
| Terminal                                                                                         |
| [doc] CV.txt                                                                                     |
| [bin] Recycle Bin                                                                                |
+--------------------------------------------------------------------------------------------------+
| [VonnOS] [View as page] [Intro.exe] [Trophy cabinet]           | [cup] 0/8  [spk] [moon] 12:04 | |
+--------------------------------------------------------------------------------------------------+
```

Work window and a project window:

```text
+-[ C:\Work ]------------------------------------------ _ [] x-+
| [All] [Software development] [Project management]            |
| C:\WORK> dir /all_                                           |
| +----------------------------------------------------------+ |
| | [dir]      [dir]*     [dir]*     [dir]      [dir]        | |
| | Alunsina   HeronPay   eHanda     Idiya      UMak Kalinga | |
| +----------------------------------------------------------+ |
+-[ 5 object(s), double-click a folder ]-----------------------+
        +-[ Idiya ]--------------------------------------- _ [] x-+
        | Full-stack development and project management, solo     |
        | Problem. <owner text>                                   |
        | What I did. <owner points>                              |
        | Stack: <owner text>        [Live]                       |
        +---------------------------------------------------------+
  (* = award star, links to that award; AWARD-02)
```

VonnOS menu and the goodbye screen:

```text
+--+--------------------+        +------------------------------------------+
|V | [exe] Intro.exe    |        |                                          |
|o | [dir] Work         |        |   Shutting down VonnOS...                |
|n | [cup] Awards       |        |   Thanks for stopping by.                |
|n | [box] Toolbox      |        |                [ Restart ]               |
|O | [lnk] Links        |        |                                          |
|S | [trm] Terminal     |        +------------------------------------------+
|  | [doc] CV.txt       |
|  | [bin] Recycle Bin  |
|  | Tidy windows       |
|  | Shut down...       |
+--+--------------------+
[VonnOS]
```

## Redesign Page View (about 390 px)

```text
+--------------------------------------+
| +-[ Intro.exe ]----------------------+|
| | +------+ Vonn Salve                ||
| | |photo | Full-stack developer and  ||
| | +------+ project manager           ||
| | <about text>                       ||
| | [Download CV] [Try the desktop]    ||
| | +--------------------------------+ ||
| | | Type help and press Enter.     | ||
| | | C:\VONN> _                     | ||
| | +--------------------------------+ ||
| +------------------------------------+|
| +-[ Awards ]-------------------------+|
| |  [cup]     [cup]     [medal]       ||
| |  ============================      ||
| |  Champion, Blockchain Campus ...   ||
| |  <all award facts, as today>       ||
| +------------------------------------+|
| +-[ Work ]---------------------------+|
| |  (filter, typed line, cards: as    ||
| |   today, WORK-01 to WORK-06)       ||
| +------------------------------------+|
| +-[ Tools ]--------------------------+|
| +-[ Links ]--------------------------+|
|                       +-------------+ |
|                       | [cup] 2/8 ^ | |
|                       +-------------+ |
+--------------------------------------+
| [Menu]  Work           [spk] [moon]  |
+--------------------------------------+
```

Desktop view on a phone (after "Try the desktop"): icons as a grid at the top, one window in front at full width, the same taskbar.

## Redesign Components And States

| Component | Content | Loading | Empty | Error |
| --- | --- | --- | --- | --- |
| Desktop layer | Icons, windows, taskbar, menu | Page layout shows until ready (no spinner) | n/a | Layer fails: stays on the page view |
| Section window | Same section as the page | n/a | Awards with no award: no Awards icon, no window (AWARD-01) | Failed image shows its text description |
| Project window | WORK-03 details | n/a | "Coming soon" (WORK-06) | Unknown `#link`: page as normal (WORK-04) |
| Trophy shelf | One trophy per award | n/a | Hidden with the awards section | n/a |
| Terminal | Commands from PLAY-01 | n/a | Prompt "Type help and press Enter." | Unknown command line (PLAY-01) |
| Secrets list and toast | 8 secrets, count | n/a | 0/8, all hidden | Storage blocked: counts for this page load only, as the motion flags do |
| Sound toggle | On or off | n/a | Off on first visit | Audio blocked by the browser: stays silent, no message |
| Goodbye screen | Shut-down text, Restart | n/a | n/a | n/a |
