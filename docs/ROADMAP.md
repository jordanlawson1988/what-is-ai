# Roadmap

## Before this goes public

These are decisions or checks that only Jordan can make or that have not been done yet.

- [ ] **Pick a license.** None is included. Code and teaching text are often licensed separately (for example MIT for the code and a Creative Commons license for the text and figures).
- [ ] **Fix the browser tab title.** `src/shell/head-open.html` still says "From Neuron to Language Model". The page heading is "What is Artificial Intelligence? 101".
- [ ] **Add a public description and share card.** There is no `meta name="description"` and no Open Graph tags, so a shared link shows no preview.
- [ ] **Add a byline and a way to report errors**, in the footer and the README.
- [ ] **Verify every link** (see `docs/FACT-CHECK.md`).
- [ ] **Recheck the living or deceased entries** in the people appendix.
- [ ] **Run the GitHub Pages workflow once** and confirm the published page loads.
- [ ] **Add a favicon.**

## Engineering

- A link checker script that requests every external URL and reports failures.
- Move shared CSS out of the section files into `src/css/` (see the table in `docs/ARCHITECTURE.md`).
- A print stylesheet, so the page can be saved as a PDF handout with figures as still images.
- Shareable links that open a specific 201 or 301 block when the page loads.
- Screenshot comparison in the smoke test for the figures that do not animate.

## Content ideas

- **Evaluation and benchmarks**: how models are measured, contamination, why scores saturate.
- **Diffusion and image generation**: the other large family of generative models.
- **Embeddings in depth**: how they are trained, and what distance means.
- **Safety and alignment**: what the field worries about and what is being done, with the same points-and-counterpoints treatment.
- **Cost and energy of inference**: tokens per second, price per million tokens, what a data center draws.
- **A reader's quiz at the end of each chapter**, checked in the browser.

## Larger figure upgrades

The research briefs suggested versions of four figures that run real models in the browser. Each one needs an outside library or model download, which breaks the "no external libraries" rule, so they need Jordan's call:

- A real tokenizer (the GPT-2 or GPT-4 vocabularies) beside the toy byte-pair trainer.
- GPT-2 small running in the browser, with all 144 real attention heads to explore.
- A small real embedding model for the retrieval figure in place of word counts.
- A tiny convolutional network trained on handwritten digits, showing the kernels it learns.
