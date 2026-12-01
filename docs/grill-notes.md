# Grill Notes (2026-11-24)

Owner's answers so far, for drafting the PRD. Not requirements until the owner writes them in `docs/PRD.md`.

## Decided

- Goals: personal brand leads the home page ("who you are" first); get hired and school showcase are also goals. Freelance services were dropped (Vercel free plan is non-commercial).
- Work: software development and project management, in one project list with a role filter.
- Projects: Alunsina, HeronPay, eHanda, Taskvane, UMak Kalinga.
- Team projects: owner says publishing is already permitted. Credit: owner's role plus team size, no names.
- Contact: GitHub and LinkedIn profile links, plus a downloadable CV. No form.
- CV: full contact details, downloaded through a Google Drive link, outside Git.
- No blog in version 1. Content is updated by editing repo files; no database, sign-in, or admin page.
- Hosting: Vercel free plan. Spending cap: 0 per month; any paid service needs owner approval.
- Page speed on phones: LCP 2.5 s, Lighthouse performance 90.
- Load test: 50 concurrent visitors.
- Tracking: errors and visit counts.
- Repository: public, current Git email, `main` requires a PR and `ci-pass` with 0 approvals.
- Services: Sentry (errors) and Vercel Web Analytics (visits), free plans, with a short privacy note.
- Structure: one single page, in order: intro, awards, work, about, links. Project cards expand in place, each with its own #link.
- A project whose content is not ready shows as "coming soon".
- English only. Accessibility: WCAG 2.2 AA.
- Roles: Alunsina, HeronPay, eHanda: project management. UMak Kalinga: project management. Taskvane: both (full-stack developer and project manager), solo project, per owner.
- Hackathon awards: section before work; badge on the winning project; facts plus award images as proof, no outside links. Incomplete awards show what is known. Owner says teammates already agreed to be in the portfolio.

## Still Needed From The Owner

- The owner applying `docs/prd-draft.md` to the PRD. (Summary, out-of-scope list, VonnSalve account, and roles confirmed 2026-11-24.)
- Name as shown, one-line intro, about text, LinkedIn URL, Drive CV link.
- For each award: hackathon, organizer, placement, date, project, role, team size, image.
- For each project: team size, problem, what the owner did, outcome, links, images.

## Open For Planning

- The kit's default stack includes Postgres; this site has no database, so an ADR is needed.

## From The Owner's GitHub Profile README (2026-11-24)

Source: https://github.com/Vnslv/Vnslv. Owner's decisions on it:

- Name shown: Vonn Salve.
- UMak Kalinga: project management and frontend development (needs a WORK-01 change).
- Awards: show all three, Top 10 exactly as its placement (needs an AWARD-01 change). Champion, Blockchain Campus Conference 2026. Champion, UMak CCIS Infotechnolympics Hackathon. Top 10, eGovPH Hackathon 2026 (eHanda).
- Projects stay the PRD's five.
- LinkedIn: https://www.linkedin.com/in/vonn-salve-1b05b9403/
- Unknown: which projects won the two Champion awards, organizers, dates, team sizes, and each project's problem and outcome.
- Owner (2026-11-24): the Blockchain Campus Conference 2026 award came from a hackathon and was won with HeronPay. Approved: the PRD 0.4.0 edits, README content for T03, intro "Frontend developer and project manager".
- Still unknown: which project won UMak CCIS Infotechnolympics; organizers, dates, team sizes, and roles for every award.
- Owner (2026-11-24), award facts: Blockchain Campus Conference 2026: organizer Binance Academy, role project manager, HeronPay, team size NOT given. UMak CCIS Infotechnolympics Hackathon: project HeronHub, organizer University of Makati, role project manager, team of 3. eGovPH Hackathon 2026: organizer "egovph dict" (exact wording to confirm), role project manager, eHanda, team of 5.
- Owner (2026-11-24): Blockchain Campus Conference 2026 team size is 3.
- Owner (2026-11-24): eGovPH Hackathon 2026 organizer shown as "eGovPH".
- Owner (2026-11-25), project team sizes: Alunsina 4 (a thesis project), HeronPay 3, eHanda 5, UMak Kalinga 4. Taskvane solo. Not yet in src/content/projects.ts.
- Owner (2026-11-25): remove "outcome" from projects and follow Downloads/portfolio-projects.txt. Needs WORK-03 (and name/list) PRD changes; open points asked in chat.
- Owner (2026-11-25), project file decisions: rename Taskvane to Idiya (id idiya); keep the five projects; leave private links out; add an optional Stack line. Source: Downloads/portfolio-projects.txt.
- Owner (2026-11-25): "yes to all" on images. Everyone pictured agreed. Top 10 is a later result than the Top 30 check; do not use that photo. eGovPH date still open: the check date (Sept 21, 2026) is for the Top 30 grant. Edited copies in C:\Users\Admin\portfolio-assets\edited, not approved yet.
- Owner (2026-11-25): portfolio-projects (1).txt is the current file; text is the same, it adds Drive image embed links and a folder.
- Owner (2026-11-25): T05 full run approved (go, PR, review, fixes, merge if it passes). Images: edited copies in the repo, profile photo cropped, papers blurred in infotech.jpg, both logos in T06; show final crops first.
- Owner (2026-11-25): all five edited images approved to publish; logos T06, award photos T07, profile photo T08 via one plan PR after T05. CV uploaded to the Drive CV folder.
- Owner (2026-11-25): award dates: Infotechnolympics October 2026; Blockchain Campus Conference November 2026. eGovPH date not given. The original Infotechnolympics photo on Drive may stay (owner). CV download id 1Ocqt2HoIjLeVMKR24qlCmPaDSc8vUUyj (T08).
- Owner (2026-11-25): eGovPH date July 2026. CONFLICT to confirm: the Top 30 check photo is dated September 21, 2026, and the owner said Top 10 came after Top 30.
- Owner (2026-11-25): eGovPH awarding was July 2026; the September 21 check was the prize release. Use July 2026. Conflict resolved.
- Owner (2026-11-25): T06 to T08 approved as full runs (stop before T09). UI is too boring: wants motion and something that hooks viewers; design round needed.
- Owner (2026-11-25), motion round 1: keep the look; all three hooks (window sequence, boot, living background); scroll reveals, project and filter motion, pointer effects, award confetti; noticeable and quick. Motion board published (private artifact), source in the session scratchpad. Conflict: a full boot screen vs SITE-02 (intro is the first content) and first-look (no boot). Finding: Pixelify capital C reads as O.
- Owner (2026-11-25), motion round 2: no pointer sparkles; retro cursor, hover effects, typing animation on filters. Board updated. Q1 to Q5 of round 1 not answered yet.
- Owner (2026-11-25): yes to all on motion round 2: cursor, hover, typing; boot box plus window sequence once per visit; starfield, reveals, project motion, confetti, Pause motion; bold text font for award and project names; motion ticket after T08; T06 go.
- Owner (2026-11-25): site deployed to vonn-salve.vercel.app (Vercel team innovaire); connect Vercel to GitHub; motion PRD 0.6.0 (MOTION-01 to 03, NFR-08) approved for a PR after T08, then the motion ticket; T06 may fix the Menu selector in site-shell.spec.ts.
- Owner (2026-11-25): fix the T06 section-hash finding and continue; from now on, up to three fix and re-review rounds per ticket without asking, for small fixes inside the ticket.
- Owner (2026-11-25): T07 go; Awards.test.tsx allowed; extra test-only files may be added without asking.
- T07 speed (2026-11-25): phone LCP fails with large photos (2.6 to 3.1 s in CI). Lead spike: 120 px award photos beside text and a 108x120 profile photo on phone give 0.9 s simulated, 1.9 s with real throttling. Needs the owner: design change. Picture: portfolio-assets/phone-layout.png
- Owner (2026-11-25): T07 small photos; T08 go, Intro.module.css, description for a failed photo, small profile photo. Target tonight T07+T08, then motion if time. Find in page on badge cards: open.
- Owner (2026-11-25): eGovPH placement changes from Top 10 to Top 30 ("edit the top 10 into top 30"). Photo Downloads/egovph.jfif, badge covered: edited copy in portfolio-assets/edited/egovph.jpg awaits approval and consent of all pictured.
- Owner (2026-11-25): eGovPH photo unedited; everyone pictured agreed; description confirmed; keep July 2026.
- Owner (2026-11-25): on big screens, remove the sidebar; its links go in the bottom bar.
- Owner (2026-11-25): add Idiya logo (Downloads); remove the Copy link button. T11 combined with eGovPH and sidebar: yes.
- Owner (2026-11-25): Welcome Full-stack developer and project manager; Work shown as Projects (address stays #work; See my projects); Idiya full-stack development, UMak Kalinga frontend development; filter Software development stays; About: I build full-stack web apps and lead teams from idea to shipped product as project manager. PRD 0.5.1 WORK-01 wording approved. CV and GitHub already updated by the owner.
- Owner (2026-11-26): About text moves into Welcome; About section deleted; intro strip removed; PRD 0.5.2 text approved (SITE-01, SITE-02, SITE-03 Removed); T13 go.
- Owner (2026-11-26): continue all; wants new backgrounds in light and dark mode (options to show).
- Owner (2026-11-26): add a tools and languages section, playful like a game board, logos as sprites that move and react on hover. Grill open.
- Owner (2026-11-26): background A (sky/clouds, night/stars); window headers must match it, not purple; done in T13: yes. Tools section questions open.
- Owner (2026-11-26): Tools: GitHub list plus JavaScript, HTML, CSS, Python, Next.js, Prisma, Postgres, Supabase; PM tools Figma, GitHub Projects, Jira, Google Workspace; pixel logos with text names yes; after T13 with motion yes. Continue after usage limits without asking. OPEN: Tools place and name; A1 or A2 windows; drifting clouds in light.
- Owner (2026-11-26): A2 (headers and windows match sky); drifting clouds in light: yes. Tools name and place still open.
- Owner (2026-11-26): section named Tools, between Projects and Links.
- Owner (2026-11-26): Tools board and TOOL-01/SITE-01 text approved; no Pause motion button (5-second wording proposed, pending); tab icon = mini dev sprite.
- Owner (2026-11-26): tab icon C with light outline, in T13. Motion option B: always moving, no pause control, NFR-04 exception for 2.2.2 on background and Tools motion (owner informed; agent recommended a footer icon). Reduced motion still stops all.
- T13 CI lighthouse (2026-11-26): d3d021f failed (2731, 2633, 2626). Throwaway CI comparison, 8 jobs each: main 4/8 pass, head 7/8, no tab icon 6/8, no sky 8/8, lazy photo 7/8, fonts not preloaded 8/8 (tight, best 2033 to 2040). Needs owner: layout.tsx font preload.
- Owner (2026-11-26): yes, stop preloading fonts (layout.tsx); asked why not download them (they are already self-hosted by next/font); one rerun of lighthouse per commit: yes.
- Owner (2026-11-26): Tools logos option C: real unaltered logos in brand color where the brand allows, letter tile otherwise.
- Owner (2026-11-26): Tools logos option C2: 9 allowed logos in black (JavaScript, HTML, CSS, Vue.js, Bootstrap, Next.js, TypeScript, GitHub Projects, Figma), the other 16 as black letter tiles.
- Owner (2026-12-01): keep all seventeen Tools tile letters as built (recorded in the T15 ticket); merge PR #22 if the re-review and CI pass, then stop before T09.
- Owner (2026-12-01): start T09 after PR #22 merges.
- Owner (2026-12-01): T09 parity covers shared parts only: 8 px for Welcome, Awards, Projects, Links and the taskbar against board-b.html; Tools against tools-board.html; owner-approved differences (sidebar removed 2026-11-25, Tools added 2026-11-26, sky look 2026-11-26, Download Resume label LINK-02) listed as exceptions in the ticket.
- Owner (2026-12-01): T09 parity dropped (heights differ: real content against mock placeholders; Tools uses the page window width). Supersedes the parity-scope note above.
- Owner (2026-12-01): accepts the page (live site, main 0651e39).
- Owner (2026-12-01): gate audit: tick PRD coverage (WORK-05 labelled WORK-01, CONT-01 unit tests only) and fresh-session reviews (T01, T03, T04, T09, T15 fixes not re-reviewed, accepted).
