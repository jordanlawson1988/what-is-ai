# Architecture

## Build

`build.mjs` reads `src/manifest.json`, joins the listed files in order and writes `index.html`. The join is plain concatenation, so the order in the manifest is the order on the page and the order the script runs in. The build also compiles the joined script to catch syntax errors and names the source file at fault.

`npm run check` fails if `index.html` no longer matches `src/`. CI runs it, so a commit that edits `src/` without rebuilding is caught.

## File map

```
index.html                  generated, self-contained, the thing that gets published
build.mjs                   the build
tests/smoke.mjs             browser test at phone and desktop sizes, on file://
tests/notes-e2e.mjs         browser test of the notes drawer against the local server
tests/api.test.mjs          API tests
api/                        serverless functions for community notes
db/schema.sql               the notes tables
scripts/dev-server.mjs      local server: page, public/ and /api
public/                     files served beside the page: share card, touch icon, favicon.ico
vercel.json                 hosting: what is served, when a build runs
src/manifest.json           ordered list of every part
src/shell/                  the fixed wrapper: head, the top bar, the footer and contents pop-up, the notes drawer markup and style, closing tags
src/css/base.css            color tokens, type
src/css/components.css      rules shared by several sections, moved out of the section files
src/css/redesign.css        the page design: tokens, top bar, hero, chapter chrome, figure windows, cards, footer
src/css/quiz.css            the quiz, the guess-first box, and sliders with long labels
src/sections/<id>.html      one file per section, named by the section's id
src/js/core.js              opens the closure: colors, small math helpers
src/js/engine/              the 3D stage, surfaces, boxes, line and label helpers, and the page's own text for the two demos that learn from it
src/js/figures/             one file per figure, named <section>-<what it shows>
src/js/data/                the timeline and people, the glossary, and the quiz questions
src/js/ui/                  the contents menu, the notes drawer, the chapter chrome (chapters.js) and the 101/201/301 switches
src/js/start.js             starts the animation loop and closes the closure
```

Sections in page order: `opening`, `what-is-ai`, `what-is-llm`, `lifecycle`, `history`, `compute`, `map`, `path`, then the seventeen chapters `neuron`, `descent`, `backprop`, `conv`, `diffusion` (part I), `tokens`, `attention`, `heads`, `transformer`, `training` (part II), `reinforcement`, `reasoning`, `retrieval`, `harness` (part III), `evals`, `interp`, `safety` (part IV), then the appendices `people` and `terms`.

### Community notes

Readers leave notes in a drawer opened from a tab at the edge of the page. The markup and CSS are in `src/shell/notes-drawer.html`, outside `<main>`; the script is `src/js/ui/notes-drawer.js`. The section list is one variable, `SECTIONS`, declared in `contents-menu.js` and read by both the menu and the drawer. The drawer talks to `/api` (`api/`, backed by Postgres) and is not rendered when the page is opened from a file. `npm run serve` runs the page and the API together on an in-memory database. The contract, limits, copy and moderation are in `docs/COMMUNITY-NOTES.md`.

### Icons and the share card

The favicon is an inline PNG in `src/shell/head-open.html`, so a downloaded copy of `index.html` keeps its icon. The other images cannot be inline, because link previews and iOS fetch them by address. They live in `public/` and Vercel serves them from the site root:

| File | Used for |
|---|---|
| `public/og.png` | The 1200 by 630 share card named by `og:image` |
| `public/apple-touch-icon.png` | The home-screen icon on iOS |
| `public/favicon.ico` | Crawlers that ask for `/favicon.ico` without reading the page |

All three, and the inline icon, are cut from one screenshot of the network figure. `og:url` and `og:image` hold the full site address (`https://whatisai.dev/`), because link previews need an absolute address. If the site moves to another domain, change both in `head-open.html`. The smoke test checks that the tab title matches the page heading and that every file the head names exists in `public/`.

### Where CSS lives

Four files in `src/css/` load in this order, before any section:

| File | What it holds |
|---|---|
| `base.css` | Color tokens, type, focus ring |
| `components.css` | Rules that used to sit in `<style>` blocks inside section files, moved here in their old load order: the timeline, people list, glossary, the next-word demo, tables, canvas aspect ratios |
| `redesign.css` | The page design. Tokens (`--chalk`, `--slab`, `--ink`, `--ui`, `--mono` and the rest), top bar, hero, Jordan's note, STEM tiles, chapter chrome, figure windows, buttons, Go deeper cards, path cards, contents pop-up, footer |
| `quiz.css` | The quiz at the end of a chapter, the guess-first box, and `.sliders-stack` for sliders whose label needs its own line |

A rule that only one section uses can still live in that section's file, but anything a second section reuses belongs in `src/css/`. Section files load after `src/css/`, so a rule there overrides the shared ones.

The signature details are 2 px borders, hard offset shadows with no blur (`6px 6px 0 0 var(--slab)` on cards and figures, `5px 5px 0 0 var(--ink)` on buttons) and a dot grid on the page. Titles use Archivo, sentence case, never `text-transform`. Small labels are IBM Plex Mono and are written in capitals in the source or in script, never by CSS.

### Chapter chrome (`ui/chapters.js`)

Each `section.sec` other than the path gets its navigation from script, so no chapter number is typed in two places:

- **Where the facts come from.** Titles, descriptions and chapter numbers from `SECTIONS`. Parts, the letters A to F, field tags and card descriptions from the cards in `#path`.
- **What it adds.** A part stepper, the eyebrow (`01 CHAPTER ONE`), the title and lead wrapped in a header, "Borrowed from" tags, a Read at switch for chapters with a 201 and a 301 block, a window header on every figure, the end-of-section links (`CHAPTER 1 OF 17`, an "Add a note" button where notes are available, previous and next cards), and on phones a bar with Back and Next that sticks to the bottom while the section is on screen.
- **Figure windows.** Every `figure.fig` needs `data-fig="Short name"`. Add `data-try` only when the figure computes in the browser: its header then reads `TRY IT / FIG. N / NAME` with `RUNS IN YOUR BROWSER`. Other figures get a quiet header and, if they have a canvas, `DRAG TO ROTATE`. Figures are numbered per section in page order. The first sentence of a caption is set in bold as its takeaway when it is plain text.
- **Top bar.** An `IntersectionObserver` on the sections picks the part chip and, on phones, the `01 / Title` label. The yellow line under the bar is the reading position on the whole page.
- **Switches.** `level-switch.js` runs both the path switch (every chapter, and the depth badges on the cards) and each chapter's own switch, which follows a block opened or closed by hand.
- **Notes.** `notes-drawer.js` sets `openNotes(id)` when the API is reachable. The top bar Notes button, the Notes card in the path and each "Add a note" button call it. On `file://` it stays `null` and those buttons are not shown.

### Quiz and guesses (`ui/quiz.js`, `data/quiz.js`)

`QUIZ` holds the questions that close each chapter and `GUESS` the prediction asked before a figure whose result surprises people. The format is in the comment at the top of `data/quiz.js`. Every answer has to be supported by the text of the chapter it sits in. Results are kept in the reader's own browser (`localStorage`, key `wia-quiz`) and nothing is sent anywhere. The script runs after `chapters.js`, because it places the quiz above the end-of-section links that file builds.

### The page as training text (`engine/page-text.js`)

The next-word demo and the guessing game learn from the text of the page itself, read when the reader first gets near them. Changing the prose changes their guesses, so their captions and any guess about them must not promise an exact number.

## The script

All script files share one closure and are written in plain ES5 style (`var`, function expressions) with no modules. Each figure is its own small function that looks up its canvas by id and returns early if the canvas is missing:

```js
/* ---------- tokens: byte-pair encoding, run for real ---------- */
(function(){
  var cv=document.getElementById('cv-bpe');if(!cv)return;
  ...
  scene=makeScene(cv,{yaw:0.04,pitch:0.34,spin:true,sway:true,cz:0.6,draw:function(s){ ... }});
})();
```

### Helpers from `core.js`

- `RM` true when the reader prefers reduced motion. Figures do not auto-rotate when it is set.
- `C` the color tokens read from CSS: `bg text muted rule blue deep brown yellow green red`.
- `clamp(v,a,b)`, `sig(z)`, `rgb('#rrggbb') -> [r,g,b]`, `ramp([hex,...]) -> function(t) -> [r,g,b]`.

### The 3D stage (`engine/scene.js`)

`makeScene(canvas, options)` returns a scene `s` and registers it with the shared animation loop. It handles sizing, drag to rotate, arrow keys, and only draws while the canvas is near the viewport.

| Option | Meaning |
|---|---|
| `yaw`, `pitch` | starting camera angles in radians |
| `cz` | height the camera looks at |
| `spin` | rotate on its own until the reader touches it |
| `sway` | with `spin`, rock about 0.38 rad each side of `yaw` instead of turning fully |
| `scale(s)` | pixels per world unit. Set this for anything wide so it fits a phone |
| `live()` | return true while an animation is running so the scene keeps redrawing |
| `tap(x,y)`, `hover(x,y)` | canvas-pixel callbacks for picking |
| `draw(s,t,dt)` | paint one frame |

On the scene: `s.ctx`, `s.w`, `s.h`, `s.sc`, `s.yaw`, `s.pitch`, `s.dirty` (set true to request a redraw), and `s.project(x,y,z) -> [screenX, screenY, depth, perspectiveScale]`. World z is up.

### Drawing helpers (`engine/surface.js`, `engine/boxes.js`)

- `new Surface(N, D, ext, H)` an N by N height field. `fill(fn)` takes `fn(x,y)` over [-D, D] and expects heights from 0 to 1. `draw(s, rampFn)` paints it back to front with shading.
- `line(s, a, b, style, width)`, `label(s, pos, text, color)` (keeps the text inside the canvas), `floorFrame(s, ext)`, `axes(s, surf, xLabel, yLabel, zLabel, zColor)`.
- `drawBoxes(s, list)` with boxes `{x,y,z,w,d,h,rgb:[r,g,b],on}`; returns faces for `boxAt(faces, x, y)` hit testing. `quadHit(quad, x, y)`.

## Data formats

- Timeline, in `data/history-timeline-people.js`: `E` rows are `[id, year, who, title, text, field, tags, [[label, url], ...]]`. Tags: `h` Hinton, `c` computing, `m` milestones.
- People, same file: `P` rows are `[name, born, died (0 = living), text, sourceLabel, url, [timeline ids]]`.
- Glossary, in `data/terms-glossary.js`: `G` is `[[groupName, [[term, definition], ...]], ...]`.
- Contents menu, in `ui/contents-menu.js`: `S` is the grouped section list (`[id, title, description, chapterNumber, hasDepthBlocks]`) and `R` is the list of interest routes.

## Adding or moving a chapter

1. Write `src/sections/<id>.html` using an existing chapter as the template: `<section class="sec" id="...">`, the `h2` title, a lead paragraph, a figure with `data-fig` (and `data-try` if it computes), then `<div class="tiers">` with a 201 and a 301 `<details class="tier">`.
2. Add the figure script in `src/js/figures/<id>-<name>.js`.
3. Add both files to `src/manifest.json` in the right position.
4. Add a card for the chapter in the right part of `src/sections/path.html` (`<li><a class="card ch-card" href="#id">` with its number badge, depth badges, title, one-line description and field tags; copy a neighbor). The chapter navigation, part stepper and "Borrowed from" tags are built from these cards. If the chapter starts a part, update the chip in `src/shell/head-close.html`. Fix the chapter count in the path lead and in the `claude:search` meta tag in `src/shell/head-open.html`.
5. In `src/js/ui/contents-menu.js`: add the id to the list at the top that names the depth blocks, add a row to `S` with its number, renumber the rows after it, and add it to the routes in `R` where it fits (always to `deb`).
6. Renumber `ch:` in `src/js/figures/map-tower.js` and the `c:'Chapter N'` labels in `src/js/figures/opening-grown.js`.
7. Search the prose for "chapter " followed by a number and fix every reference: `grep -rn "chapter [0-9]" src/`.
8. Add new terms to the glossary, and two to four questions to `src/js/data/quiz.js`.
9. Add the section id to `SECTION_IDS` in `api/_lib/vocab.js`, or readers cannot leave notes on it.
10. `npm run build && npm test`, then look at the new chapter at 390 px wide.

## Publishing

- **GitHub Pages**: `.github/workflows/pages.yml` tests and publishes `index.html` on every push to `main`. It has not been run yet. Turn on Pages with source "GitHub Actions" in the repository settings first.
- **Claude artifact**: `index.html` is also what is published as the Claude artifact, so the two stay identical.
