# What is Artificial Intelligence?

An interactive, single-page guide that teaches how AI and large language models work, from one neuron to agent harnesses, in the visual style of a 3Blue1Brown lecture. Author: Jordan Lawson. The goal is a page he can share with anyone that is accurate enough to hold up in a classroom. It is public: the page is live at https://whatisai.dev/ and the source is at https://github.com/jordanlawson1988/what-is-ai, so treat every file in the repository as something a stranger will read.

Read `docs/CONTENT-GUIDE.md` before writing or changing any teaching text, and `docs/ARCHITECTURE.md` before touching a figure or adding a chapter. `docs/FACT-CHECK.md` records what has been verified and what has not.

## Commands

```
npm run build   # join src/ into index.html (also syntax-checks the script)
npm test        # confirm index.html is current, then run the browser smoke test
npm run serve   # preview at http://localhost:4173, with the real /api on an in-memory Postgres
```

First time only: `npm install` and `npx playwright install chromium`.

## How the project is put together

- `index.html` is the deliverable. It is one self-contained file and it is **generated**. Never edit it by hand.
- `src/manifest.json` lists every source file in order. `build.mjs` joins them, nothing more. There is no bundler and no framework.
- `src/sections/<id>.html` holds one section each (prose, figure markup, and any CSS that only that section uses).
- `src/js/` holds the script as fragments of **one shared closure**. `core.js` opens it and `start.js` closes it, so a single fragment is not valid JavaScript by itself. Only the joined script can be checked, which `npm run build` does.
- `api/` holds the serverless functions for community notes and `scripts/dev-server.mjs` serves the page and `/api` locally. The page loads no library for it. See `docs/COMMUNITY-NOTES.md`. Do not edit the drawer text without reading its copy table there.
- After any change: `npm run build`, then `npm test`. Commit `src/` and `index.html` together.

## Rules Jordan has set (these came from his direct feedback)

1. **Accuracy beats tone.** Use the correct technical term, then explain it plainly. If a friendlier sentence would be less true, keep the true one. Every analogy has to survive a specialist reading it.
2. **Three depths in every chapter.** 101 is the core idea and is always visible. 201 is the working detail. 301 is theory and ends with "Points and counterpoints from the research", argued from published papers.
3. **Every chapter needs at least one interactive 3D figure**, and more wherever a picture would carry a point. Be generous with visuals.
4. **Figures must be honest.** Run a real calculation in the browser where one is possible. If values are invented or drawn by hand, the caption says so.
5. **Claims carry sources**, linked where the claim appears, from papers, textbooks or primary pages. Do not add a claim you cannot source.
6. **Teach. Do not describe the page.** No sentences about what the guide is, who it is for, what a course would cover, or what was asked for. This kind of wording has been removed twice.
   Exception: the "A note from Jordan" block near the top of the page is Jordan's personal statement in his own words. Do not edit, shorten or reword it, and do not apply the writing rules to it.
7. **New material goes where it belongs in the sequence**, as a full chapter, never in a "bonus" or "going further" section. Then renumber everywhere (checklist in `docs/ARCHITECTURE.md`).
8. **Chapter titles** give the technical name with a plain phrase in parentheses when the name alone would lose a beginner, for example "Gradient descent (rolling downhill)".
9. **Phone first.** Check everything at 390 px wide. The page must never scroll sideways.
10. **No external libraries in the page.** The 3D engine is custom. Outside requests are limited to Google Fonts, the site's own `/api`, and Ably's event stream for live notes.
11. **No logos, no copyrighted characters, no photos of real people.**

## Writing rules (short version)

Full list in `docs/CONTENT-GUIDE.md`. The ones broken most often:

- No em dashes and no middle-dot separators. Use a comma, a colon or two sentences.
- No "It's not X, it's Y" constructions, no three-word fragment runs, no rhetorical-question headings.
- Avoid: delve, leverage, robust, seamless, crucial, unlock, landscape, journey, "at its core", "it's worth noting".
- Sentence case. Plain verbs. Define a term the first time it appears.

## Gotchas

- Text inside JavaScript strings uses escapes such as `’` for a curly apostrophe. HTML files use the literal character. Search for both forms.
- Figures sway on their own by about 0.38 radians each way. Labels have to stay readable and inside the canvas at both ends of that swing, on a phone.
- Chapter numbers appear in prose ("chapter 7"), in the tower, in the opening figure and in the contents menu. Nothing numbers them automatically. `npm test` catches a mismatch between the chapter list, the contents menu and the page, but not a stale number inside a sentence.
- If a paper link or a figure comes from memory, say so in `docs/FACT-CHECK.md` until someone has opened it.
- Say what you verified and what you did not when you finish a change.
