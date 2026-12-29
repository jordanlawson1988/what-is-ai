# What is Artificial Intelligence?

An interactive, single-page guide to how AI and large language models work, starting from one artificial neuron and ending with how finished models are used, tested and kept safe. Every idea has a 3D figure you can rotate and play with, and most of the figures run the real calculation in your browser: a small network trains, a tokenizer learns its merges, a gradient vanishes layer by layer.

**Read it at [whatisai.dev](https://whatisai.dev/).** You can also open `index.html` in any browser: it is one self-contained file with no install and no server.

## What it covers

Each chapter is written at three depths. **101** is the core idea and is always visible. **201** opens the working detail. **301** covers the theory and the arguments researchers are still having, with the papers linked. A short quiz closes each chapter, and it is marked in your browser and stored nowhere else.

**How networks learn**

1. A neuron is a small function
2. Gradient descent (rolling downhill)
3. Backpropagation
4. Convolutional networks (how machines learned to see)
5. Diffusion (how machines learned to draw)

**How language models work**

6. Tokenization (how text becomes pieces)
7. Words as vectors, and attention
8. Attention heads (many questions at once)
9. The Transformer (the whole stack, put together)
10. Training a language model

**After the base model**

11. Reinforcement learning
12. Reasoning models (thinking before answering)
13. Retrieval (giving a model something to read)
14. Skills and harnesses

**Judging a finished model**

15. Evaluation (how to tell whether a model is any good)
16. Interpretability (looking inside a model)
17. Safety and alignment (getting a model to do what we mean)

Before the chapters there is a plain-language overview: what AI and an LLM are, how a model is made, where the idea came from (a timeline from 1936 to 2025), what it costs in computing and electricity, and how the pieces fit together. After them come two appendices: the people behind the timeline, and a glossary.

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

- `src/css/` the color tokens and type (`base.css`), shared component rules (`components.css`) and the page design (`redesign.css`)
- `src/sections/` one file per section of the page
- `src/js/engine/` the small 3D engine, drawn on a plain 2D canvas
- `src/js/figures/` one file per interactive figure
- `src/js/data/` the timeline, the people, the glossary and the quiz questions
- `src/js/ui/` the contents menu, the notes drawer, the chapter navigation and the 101/201/301 switches
- `public/` the share card and icons that are served beside the page
- `docs/` how the project is organized, the writing rules, the fact-check log and the roadmap

`CLAUDE.md` holds the working rules for anyone using Claude Code on this project.

## Community notes

Readers can add notes, votes, replies and reactions to any section. The API lives in `api/` and needs these environment variables on Vercel: `DATABASE_URL` (Neon), `SESSION_SECRET`, `MOD_TOKEN` and, optionally, `ABLY_API_KEY` for live updates. Locally none are needed. Opened from a file, the page has no notes.

Moderating notes: open the drawer, choose Moderator at the foot and enter `MOD_TOKEN`. Details are in `docs/COMMUNITY-NOTES.md`.

## Accuracy

The technical content was checked in December 2026 against textbooks and the original papers, and sources are linked where each claim appears. `docs/FACT-CHECK.md` lists what was corrected and what has not yet been verified. If you find an error, please [open an issue](https://github.com/jordanlawson1988/what-is-ai/issues/new) with a source.

## Publishing

The site is hosted on Vercel, configured in `vercel.json`. Work happens on `feature/*` branches, which do not deploy. Merging into `develop` publishes a preview, and merging `develop` into `main` publishes the live site. Vercel serves only `index.html`, and the deploy fails if `index.html` is out of date with `src/`, so run `npm run build` and `npm test` before merging.

## Credits

Created and directed by Jordan Lawson. Built with Claude, which wrote the code and drafted the text under his direction. The visual approach is inspired by Grant Sanderson's 3Blue1Brown.

## License

Copyright 2026 Jordan Lawson.

- **Code** is under the [MIT License](LICENSE). That covers the build script, the 3D engine, the code that draws the figures, and the tests.
- **Text and figures** are under [Creative Commons Attribution 4.0 International](LICENSE-CONTENT) (CC BY 4.0). That covers the teaching text, the figures as they appear on the page, and the images in `public/`. You may share and adapt them, including commercially, if you credit Jordan Lawson and link to this page.

The fonts are loaded from Google Fonts under their own licenses and are not part of this repository.
