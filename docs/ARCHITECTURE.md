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
src/shell/                  the fixed wrapper: head, the footer and contents pop-up, the notes drawer markup and style, closing tags
src/css/base.css            colour tokens, type, page column
src/sections/<id>.html      one file per section, named by the section's id
src/js/core.js              opens the closure: colours, small maths helpers
src/js/engine/              the 3D stage, surfaces, boxes, line and label helpers
src/js/figures/             one file per figure, named <section>-<what it shows>
src/js/data/                the timeline and people, and the glossary
src/js/ui/                  the contents menu, the notes drawer and the 101/201/301 switch
src/js/start.js             starts the animation loop and closes the closure
```

Sections in page order: `opening`, `what-is-ai`, `what-is-llm`, `map`, `lifecycle`, `compute`, `path`, then the thirteen chapters `neuron`, `history`, `descent`, `backprop`, `conv`, `tokens`, `training`, `attention`, `heads`, `reinforcement`, `harness`, `retrieval`, `interp`, then the appendices `people` and `terms`.

### Community notes

Readers leave notes in a drawer opened from a tab at the edge of the page. The markup and CSS are in `src/shell/notes-drawer.html`, outside `<main>`; the script is `src/js/ui/notes-drawer.js`. The section list is one variable, `SECTIONS`, declared in `contents-menu.js` and read by both the menu and the drawer. The drawer talks to `/api` (`api/`, backed by Postgres) and is not rendered when the page is opened from a file. `npm run serve` runs the page and the API together on an in-memory database. The contract, limits, copy and moderation are in `docs/COMMUNITY-NOTES.md`.

### Icons and the share card

The favicon is an inline PNG in `src/shell/head-open.html`, so a downloaded copy of `index.html` keeps its icon. The other images cannot be inline, because link previews and iOS fetch them by address. They live in `public/` and Vercel serves them from the site root:

| File | Used for |
|---|---|
| `public/og.png` | The 1200 by 630 share card named by `og:image` |
| `public/apple-touch-icon.png` | The home-screen icon on iOS |
| `public/favicon.ico` | Crawlers that ask for `/favicon.ico` without reading the page |

All three, and the inline icon, are cut from one screenshot of the network figure. `og:url` and `og:image` hold the full site address (`https://what-is-ai-theta.vercel.app/`), because link previews need an absolute address. If the site moves to another domain, change both in `head-open.html`. The smoke test checks that the tab title matches the page heading and that every file the head names exists in `public/`.

### Where shared CSS lives

Most CSS sits in a `<style>` block at the top of the section that first needed it, and later sections reuse it. The shared rules are in these places:

| Rules | File |
|---|---|
| Colour tokens, type, column | `src/css/base.css` |
| Contents menu, pop-up, floating button, figure frame (`.fig`) | `src/sections/opening.html` |
| `.sec`, `.path`, `.aside`, `.two` | `src/sections/what-is-ai.html` |
| `.chips`, `.st-card` | `src/sections/map.html` |
| `.ctl`, `.btn`, `.sliders`, `.eq` | `src/sections/neuron.html` |
| `.srcline`, `.sub` | `src/sections/history.html` |
| `.status` | `src/sections/descent.html` |
| `.code`, `.practice` | `src/sections/attention.html` |
| Tables (`.facts`), text inputs, aspect ratios of newer figures | `src/sections/people.html` |
| 101/201/301 blocks (`.lvl`, `.tier`, `.sub2`, `.debate`) | `src/sections/terms.html` |

Moving these into `src/css/` would be tidier. It changes the order the rules load in, so do it as one deliberate change and compare screenshots before and after.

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
- `C` the colour tokens read from CSS: `bg text muted rule blue deep brown yellow green red`.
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
- `line(s, a, b, style, width)`, `label(s, pos, text, colour)` (keeps the text inside the canvas), `floorFrame(s, ext)`, `axes(s, surf, xLabel, yLabel, zLabel, zColour)`.
- `drawBoxes(s, list)` with boxes `{x,y,z,w,d,h,rgb:[r,g,b],on}`; returns faces for `boxAt(faces, x, y)` hit testing. `quadHit(quad, x, y)`.

## Data formats

- Timeline, in `data/history-timeline-people.js`: `E` rows are `[id, year, who, title, text, field, tags, [[label, url], ...]]`. Tags: `h` Hinton, `c` computing, `m` milestones.
- People, same file: `P` rows are `[name, born, died (0 = living), text, sourceLabel, url, [timeline ids]]`.
- Glossary, in `data/terms-glossary.js`: `G` is `[[groupName, [[term, definition], ...]], ...]`.
- Contents menu, in `ui/contents-menu.js`: `S` is the grouped section list (`[id, title, description, chapterNumber, hasDepthBlocks]`) and `R` is the list of interest routes.

## Adding or moving a chapter

1. Write `src/sections/<id>.html` using an existing chapter as the template: `<section class="sec" id="...">`, the `101` label, a lead paragraph, a figure, then `<div class="tiers">` with a 201 and a 301 `<details class="tier">`.
2. Add the figure script in `src/js/figures/<id>-<name>.js`.
3. Add both files to `src/manifest.json` in the right position.
4. Add the chapter to the list in `src/sections/path.html` and fix the chapter count in its lead and in the `claude:search` meta tag in `src/shell/head-open.html`.
5. In `src/js/ui/contents-menu.js`: add the id to the list at the top that names the depth blocks, add a row to `S` with its number, renumber the rows after it, and add it to the routes in `R` where it fits (always to `deb`).
6. Renumber `ch:` in `src/js/figures/map-tower.js` and the `c:'Chapter N'` labels in `src/js/figures/opening-grown.js`.
7. Search the prose for "chapter " followed by a number and fix every reference: `grep -rn "chapter [0-9]" src/`.
8. Add new terms to the glossary.
9. `npm run build && npm test`, then look at the new chapter at 390 px wide.

## Publishing

- **GitHub Pages**: `.github/workflows/pages.yml` tests and publishes `index.html` on every push to `main`. It has not been run yet. Turn on Pages with source "GitHub Actions" in the repository settings first.
- **Claude artifact**: `index.html` is also what is published as the Claude artifact, so the two stay identical.
