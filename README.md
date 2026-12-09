# What is Artificial Intelligence? 101

An interactive, single-page guide to how AI and large language models work, starting from one artificial neuron and ending with the tools and harnesses that put models to work. Every idea has a 3D figure you can rotate and play with, and most of the figures run the real calculation in your browser: a small network trains, a tokenizer learns its merges, a gradient vanishes layer by layer.

Open `index.html` in any browser. It is one self-contained file with no install and no server.

## What it covers

Each chapter is written at three depths. **101** is the core idea and is always visible. **201** opens the working detail. **301** covers the theory and the arguments researchers are still having, with the papers linked.

1. A neuron is a small function
2. Where the idea came from (a timeline from 1936 to today)
3. Gradient descent (rolling downhill)
4. Backpropagation
5. Convolutional networks (how machines learned to see)
6. Tokenization (how text becomes pieces)
7. Training a language model
8. Words as vectors, and attention
9. Attention heads (many questions at once)
10. Reinforcement learning
11. Skills and harnesses
12. Retrieval (giving a model something to read)
13. Interpretability (looking inside a model)

Before the chapters there is a plain-language overview of what AI and an LLM are, how a model is made and how the pieces fit together. After them come two appendices: the people behind the timeline, and a glossary.

## Working on it

You need Node 20 or newer.

```
npm install
npx playwright install chromium   # once, for the tests
npm run build                     # join src/ into index.html
npm test                          # build check, API tests, browser tests
npm run test:api                  # API tests only
npm run serve                     # preview at http://localhost:4173, with /api on an in-memory database
```

The page is built from small files in `src/` that are joined in the order given by `src/manifest.json`. There is no framework and no bundler. Edit the files in `src/`, run the build, and commit `src/` and `index.html` together.

- `src/sections/` one file per section of the page
- `src/js/engine/` the small 3D engine, drawn on a plain 2D canvas
- `src/js/figures/` one file per interactive figure
- `src/js/data/` the timeline, the people and the glossary
- `public/` the share card and icons that are served beside the page
- `docs/` how the project is organized, the writing rules, the fact-check log and the roadmap

`CLAUDE.md` holds the working rules for anyone using Claude Code on this project.

## Community notes

Readers can add notes, votes, replies and reactions to any section. The API lives in `api/` and needs these environment variables on Vercel: `DATABASE_URL` (Neon), `SESSION_SECRET`, `MOD_TOKEN` and, optionally, `ABLY_API_KEY` for live updates. Locally none are needed. Opened from a file, the page has no notes.

Moderating notes: open the drawer, choose Moderator at the foot and enter `MOD_TOKEN`. Details are in `docs/COMMUNITY-NOTES.md`.

## Accuracy

The technical content was checked in December 2026 against textbooks and the original papers, and sources are linked where each claim appears. `docs/FACT-CHECK.md` lists what was corrected and what has not yet been verified. If you find an error, please open an issue with a source.

## Publishing

The site is hosted on Vercel, configured in `vercel.json`. Work happens on `feature/*` branches, which do not deploy. Merging into `develop` publishes a preview, and merging `develop` into `main` publishes the live site. Vercel serves only `index.html`, and the deploy fails if `index.html` is out of date with `src/`, so run `npm run build` and `npm test` before merging.

## Credits

Created and directed by Jordan Lawson. Built with Claude, which wrote the code and drafted the text under his direction. The visual approach is inspired by Grant Sanderson's 3Blue1Brown.

## License

Not yet chosen. Until a license is added, all rights are reserved.
# what-is-ai
