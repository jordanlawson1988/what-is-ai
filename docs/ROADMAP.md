# Roadmap

## Engineering

- Move shared CSS out of the section files into `src/css/` (see the table in `docs/ARCHITECTURE.md`).
- A print stylesheet, so the page can be saved as a PDF handout with figures as still images.
- Shareable links that open a specific 201 or 301 block when the page loads.
- Screenshot comparison in the smoke test for the figures that do not animate.

## Content ideas

- **Speech and music**: how the diffusion and next-token ideas carry over to sound. The page covers pictures and text only.
- **What AI is doing to work and school**: the measured effects so far. It needs its own research pass, because the studies are recent and disagree.
- **Robotics and self-driving**: where learned models meet the physical world.
- **Learning from sentences, larger**: the skip-gram figure in chapter 7 uses 75 sentences. A few thousand would show analogies.

## Larger figure upgrades

The research briefs suggested versions of four figures that run real models in the browser. Each one needs an outside library or model download, which breaks the "no external libraries" rule, so they need Jordan's call:

- A real tokenizer (the GPT-2 or GPT-4 vocabularies) beside the toy byte-pair trainer.
- GPT-2 small running in the browser, with all 144 real attention heads to explore.
- A small real embedding model for the retrieval figure in place of word counts.
- A tiny convolutional network trained on handwritten digits, showing the kernels it learns.
