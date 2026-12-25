# Portfolio website

Amogh Ajoy's portfolio. Static, front end only. Astro + TypeScript, no UI framework.

- `npm run dev` starts the dev server, `npm run build` type-checks and builds to `dist/`.
- `src/data/content.ts`: all copy. Add projects, jobs and the about me (`about.bio`) here.
- `src/data/points.ts`: the four points, as shot coordinates in feet on a real court.
- `src/scripts/court3d.ts` draws the 3D court, `flight.ts` is the ball's path, `match.ts` plays a
  point when its tab opens. `timeline.ts` moves the ball down the experience timeline.
- `src/layouts/Page.astro`: shared shell (tabs, court, surface switch script). One file per tab in
  `src/pages/`.
- `src/styles/global.css`: all styling.

## Design decisions

Record new design decisions here, with the reason.

**Direction: night session.** Amogh chose https://wild-hours-611915.framer.app/ as the reference for
the design system, "not nearly as intricate". Taken from it: near-black page, one electric accent,
tight grotesque headlines, mono for small details, a timeline. Do not copy its
layout, wording or code-editor jokes; our idea is tennis. (An earlier version used court paint for
the whole page and was replaced.)

**The site is one game of tennis, and Amogh is serving.** Each tab is a point he wins: Home 0–0,
Projects 15–0, Experience 30–0, About 40–0, Contact is Game. Opening a tab plays its point, then the
score changes. If a tab is added, the scoring has to still make sense.

**The 3D court is the one bold element.** It is drawn like a TV replay, with the ball's real flight
through the air. It sits beside the heading on every page, swings a little with the mouse, and is
never covered by buttons or labels.

**The tennis must be right.** Visitors who play will notice.
- The court is to scale (36 x 78 ft), and so is the net.
- The server's score comes first. Serves alternate sides, starting from the right, and land in the
  diagonal service box.
- Winners land inside the singles lines and every shot clears the net. Captions match the shots.
- Solid yellow is Amogh's shot, dashed white the opponent's, rings are bounces.

**Home is only a name, a short intro and the court.** Amogh asked for it to be really simple, with the
tabs as the only way to other content. No teasers, buttons or scrolling to it.

**Each tab is a real page.** Astro's `ClientRouter` swaps them and the court has
`transition:persist`, so it never reloads. Page transitions are off; the ball is what moves.

**Colour.** Yellow (`--ball`) is the accent: the ball, his score, the current tab, links to act on.
The only other colour is the court (`--court`), reused when hovering a project, with its pale tint
(`--tag`) on tool boxes. The visitor picks hard, clay or grass, and all three follow.

**Type.** Bricolage Grotesque, tight, for headings. Geist for reading. Geist Mono only for scores,
dates, tabs and tools. All self-hosted.

**White court lines do the job of boxes.** No grey fills, no rounded corners, no outlined cards (Amogh
found them sloppy). Round is reserved for the ball. Spacing is in px on a 4px grid.

**Projects** are full-width rows between court lines, their columns lined up with the heading and the
court above. A short description, not bullets, and tools in filled boxes (Amogh's preferences), plus
one real result as a line of text, never a giant number. The whole row links to GitHub and fills with
court colour on hover; without a link it is not clickable.

**Experience** sits straight on the page. The timeline is a painted line with a circle per job, and the
ball hops between them as the reader scrolls. Current jobs have a yellow ring. Key results are white (`**like this**` in the content), everything else grey.

**Motion.** A point plays once, on first arrival, and can be replayed. The only unprompted motion is a
few ball bounces before the first serve. The timeline ball only moves with
scrolling. With reduced motion, points are shown finished and the timeline ball steps without hopping.

### Never
Gradients of any kind, gradient text, glow, glass or glossy blobs, emoji, soft drop shadows, rounded or grey-filled cards, all-caps
eyebrow labels, `//` labels, one coloured word in a headline, fade-up-on-scroll, decorative arrows.

### Copy
Plain and specific. Every number must come from the resume or from Amogh; never invent one. Tennis
terms label the score and the point only, not the content. Never publish his phone number (it is on
the resume PDF, so do not link that file as is).
