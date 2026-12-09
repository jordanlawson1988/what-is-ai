# Fact-check log

The page has been through two research passes, both in December 2026. This file records what changed, what was deliberately left out, and what is still unverified. Keep it current: add a dated entry whenever a claim is checked or corrected.

## Pass 1: applied

- AI and machine learning are defined separately (AI includes methods that do not learn).
- Memorization: models can reproduce training passages, stated with its caveats.
- Post-training rewritten: supervised fine-tuning, RLHF or DPO, reinforcement learning on checkable tasks, distillation.
- Compute growth figures taken from Epoch AI.
- ReLU and AdamW described correctly.
- Attention weights are not presented as an explanation of a model's decision.
- The king and queen vector result carries its caveat (analogy demos exclude the input words).
- Backpropagation history: Linnainmaa 1970, Werbos 1974 and 1982, Rumelhart, Hinton and Williams 1986 as the paper that popularized it.
- Second AI winter dated 1987 to 1993 as a convention. ImageNet at 3.2 million images in 2009. Mark I Perceptron demonstrated in 1960.

## Pass 2: applied

- Chinchilla figure uses the Epoch AI refit (E 1.8172, A 482.01, B 2085.43, alpha 0.3478, beta 0.3658; Besiroglu et al. 2024) and teaches about 20 training tokens per parameter. The constants printed in Hoffmann et al. 2022 are inconsistent with that paper's own tables.
- DeepSeek: R1-Zero used reinforcement learning alone. The released R1 added supervised starting data.
- Sigmoid wording: the slope is at most one quarter, and with typical starting weights each layer shrinks the signal several-fold.
- Double descent added under the overfitting figure.
- Optimizer race: confirmed heavy-ball momentum, and the caption notes that Adam with a fixed step hovers near the minimum. Dinh et al. 2017 added as a counterpoint on sharp minima.
- Feed-forward layers hold "most, typically two-thirds or more" of the weights. Layer counts given as roughly 30 to 130.
- Layer-hierarchy claim hedged as a probing trend.
- Bandit and RLHF wording corrected (InstructGPT raters agreed about 73 percent of the time).
- Largest published model sizes stated with total and active weights.
- Opening figure: weights move both up and down. Four code-card descriptions corrected.
- Harness chapter: MCP's move to a Linux Foundation body, context engineering, task-length doubling from Kwa et al. 2025.

## Deliberately left out

- **Updated 2026 spending total.** A figure of 720 to 740 billion dollars appeared only in secondary trackers. The page keeps the February 2026 forecast of about 650 billion and says guidance rose later. Replace it once the companies' full-year numbers are out (early 2027).
- **SWE-bench Verified retirement and Agent Skills dates.** Reported in the research, but the page does not discuss either, and the sources were secondary.

## Still unverified

- **Links.** Two new paper links were confirmed by search (Kwa et al., arXiv 2503.14499; Petrov et al., arXiv 2305.15425). Most other links, including roughly 20 arXiv links added with chapters 5, 6, 9, 12 and 13, were written from memory or from the research reports and have not been opened one by one. A link checker is on the roadmap.
- **Living or deceased** in the people appendix came from pages that may have been cached. Recheck before publishing.
- **Details from the research briefs, not from the papers themselves:** AlexNet's 15.3 versus 26.2 percent, the Voita pruning result (38 of 48 heads for 0.15 BLEU), the citation audit (51.5 and 74.5 percent), the 21 million passage index, sparse-autoencoder dictionary sizes, and the description of Google DeepMind's March 2025 report.
- **GitHub Pages workflow** has never run.

## Claims that will go stale

Recheck these on a schedule: capital spending, largest model sizes, tokenizer vocabulary sizes ("Claude: not published"), the task-length doubling rate, who governs MCP, and anything described as current practice in the lifecycle and harness chapters.

## Which figures compute and which are drawn

Computed live in the browser: neuron surface and forward passes, gradient descent surface, the backpropagation network, optimizer race, computational graph, vanishing gradients, overfitting fit, letter-pair language model, softmax temperature, Chinchilla surface, Q-learning grid, bandit, byte-pair encoding, convolution kernels, cosine retrieval (on word counts), superposition toy model, KV cache arithmetic.

Illustrative, and captioned as such: the opening figure, the tower, the lifecycle block heights, the next-word demo numbers, word vectors and word space, attention arcs, the causal mask weights, the three attention heads, the RLHF pipeline, the context-window block sizes.
