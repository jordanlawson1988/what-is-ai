# Fact-check log

The page has been through two research passes and one verification pass, all in December 2026. This file records what changed, what was deliberately left out, and what is still unverified. Keep it current: add a dated entry whenever a claim is checked or corrected.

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

## Pass 3: links and people, 9 December 2026

- **Every external link was opened or confirmed.** 181 addresses were checked with `scripts/check-links.mjs` and then compared with what the page says each one is. 168 were opened and matched, including all 66 arXiv papers (title and authors checked through the arXiv API), every Wikipedia page and every nobelprize.org page. 12 sit on sites that refuse scripts (Britannica, ACM, Axios, four DOIs, two PubMed Central papers, VentureBeat) and were confirmed through Crossref, Europe PMC or a search for the exact title.
- **Three links replaced.** CERN moved its history page. The Bell Labs record for Shannon's 1951 paper had turned into a generic listing, so the link now goes to the paper's DOI. The ImageNet "About" page refused every connection, so the 2009 entry now cites the ImageNet paper (Deng et al., CVPR 2009), which is where the 3.2 million figure comes from.
- **No wrong paper and no wrong author was found.** Seven papers show a year one later on the page than on arXiv, because the page gives the conference or journal year.
- **One source added.** The Google DeepMind result in chapter 13 had no link. It now cites the team's post of 26 March 2025.
- **Six details checked against the papers themselves**, all as the page states them: AlexNet's 15.3 against 26.2 percent top-5 error (the 15.3 is the ensemble entry; one network alone scored 18.9), Voita et al.'s 38 of 48 heads for 0.15 BLEU, the citation audit's 51.5 and 74.5 percent (Liu, Zhang and Liang), the 21 million passage index (Lewis et al.), the sparse-autoencoder dictionary sizes, and the DeepMind report.
- **People appendix.** All 36 entries were checked against Wikidata and the current English Wikipedia page: 17 deceased, each with a matching year of death, and 19 living. A search for a 2025 or 2026 death or obituary was run for each of the 19 and found none. No entry changed.

## Deliberately left out

- **Updated 2026 spending total.** A figure of 720 to 740 billion dollars appeared only in secondary trackers. The page keeps the February 2026 forecast of about 650 billion and says guidance rose later. Replace it once the companies' full-year numbers are out (early 2027).
- **SWE-bench Verified retirement and Agent Skills dates.** Reported in the research, but the page does not discuss either, and the sources were secondary.

## Still unverified

- **A very recent death.** The check above reads reference pages, which can lag by days. Three of the living are 79 or older (John Hopfield, born 1933; Seppo Linnainmaa, 1945; Paul Werbos, 1947). Recheck the appendix every few months.
- **Two birth years.** Ashish Vaswani's 1980 rests on Wikipedia alone, and Wikidata disagrees. Alex Krizhevsky's is not published by any source good enough to cite, so the page leaves it out.
- **Links that redirect.** Three resolve through a redirect today (the OpenAI tokens article, Anthropic's "Building effective agents", the MCP introduction). Run `npm run check:links` before each release.

## Claims that will go stale

Recheck these on a schedule: capital spending, largest model sizes, tokenizer vocabulary sizes ("Claude: not published"), the task-length doubling rate, who governs MCP, and anything described as current practice in the lifecycle and harness chapters.

## Which figures compute and which are drawn

Computed live in the browser: the next-word demo and the guessing game (both count the text of the page), vectors learned by skip-gram from 75 sentences, the diffusion sampler (exact noise estimate from known data, no network), majority voting, the two-model exam, the coin grid (Q-learning), neuron surface and forward passes, gradient descent surface, the backpropagation network, optimizer race, computational graph, vanishing gradients, overfitting fit, letter-pair language model, softmax temperature, Chinchilla surface, Q-learning grid, bandit, byte-pair encoding, convolution kernels, cosine retrieval (on word counts), superposition toy model, KV cache arithmetic.

Illustrative, and captioned as such: the opening figure, the tower, the lifecycle block heights, word vectors and word space, attention arcs, the causal mask weights, the three attention heads, the RLHF pipeline, the context-window block sizes.

## December 10, 2026: the Transformer chapter and the new order

Part II now runs tokens, attention, heads, the Transformer, training, the order a real language model is built and trained in. "How it all fits together" moved to the end of the overview sections. Chapter numbers in prose, the tower, the opening figure, the contents list and the chips were renumbered to 14.

Checked against the papers themselves (abstract pages, or the PDF text for numbers from tables):

- Vaswani et al. 2017: 6 encoder and 6 decoder layers, d_model 512, d_ff 2048, LayerNorm(x + Sublayer(x)), base model 65 million parameters (Table 3).
- Radford et al. 2019 (GPT-2): sizes 117M to 1542M, the largest 48 layers at width 1600, vocabulary 50,257, context 1024, normalization moved to the input of each sub-block, an extra normalization after the final block.
- Brown et al. 2020 (GPT-3, Table 2.1): 175.0B with 96 layers, d_model 12,288, 96 heads; GPT-3 Small 125M with 12 layers at 768; d_ff = 4 d_model; pre-normalization.
- Kaplan et al. 2020, equation 2.1: N ≈ 12 n_layer d_model², biases and sub-leading terms excluded. The page's counts (174.6 billion for GPT-3, about 1,555 million for GPT-2's largest, 123.5 million for GPT-3 Small) are computed from it and differ from the published totals by 0.2 to 1.2 percent.
- Geva et al. 2020: feed-forward layers are two-thirds of a Transformer's parameters.
- He et al. 2015, Ba et al. 2016, Zhang and Sennrich 2019, Elhage et al. 2021, Xiong et al. 2020, Belrose et al. 2023, Gu and Dao 2023, Jelassi et al. 2024, Waleffe et al. 2024: each claim matches the abstract or opening section.
- Sun et al. 2024: the abstract supports "a surprising amount of uniformity" in middle layers and graceful degradation "for some classes of problems". The page keeps both qualifiers.

Not fully verified:

- Liu et al. 2020: the abstract supports the residual-branch explanation and names Admin. That Admin works by changing initialization is from the paper's name (adaptive model initialization) and has not been checked in the full text.
- The tiny Transformer figure uses seeded random weights, stated in its caption. Its attention percentages and differences are computed, not illustrative.

## December 29, 2026: four new chapters, a new order and a quiz

New chapters: diffusion (5), reasoning models (12), evaluation (15), safety and alignment (17). History moved to the overview and retrieval now comes before the harness chapter. New passages: electricity use, why models make things up, where training text comes from, how word vectors are learned, and advice on getting better answers.

Checked against the paper's own text, not only its abstract:

- Chain of thought: 17.9 to 56.9 percent on GSM8K for PaLM 540B. Both prompts contained worked examples and only one showed the steps. Self-consistency: 56.5 to 74.4 percent with 40 samples.
- DDPM: 1,000 steps, large-scale features appear first. Classifier-free guidance formula. Stable Diffusion's factor of 8 and 4 channels, from its model card.
- Snell et al. 2024, MMLU's 14,079 test questions, Gao et al. on reward-model overoptimization, Grace et al.'s survey (2,778 researchers, median 5 percent), Gender Shades error rates.
- GPT-3's training mixture (table 2.2) and Llama 3's 15.6 trillion tokens. Kalai et al.'s birthday example. Shannon 1951: 79 of 102 characters on the first try.
- METR's January 2026 and November 2026 estimates, the 2026 International AI Safety Report, OpenAI's o1 post and its 2016 boat-race post, the Center for AI Safety statement and its signatories.
- Arithmetic in the text and the figures was recomputed separately, including the tipping point of 0.717 points in the coin figure, margins of error, and the share of wrong rankings at 100 questions.

An independent pass over the same text on the same day corrected about 30 sentences that said more than their sources do. The main ones: the reply to the "collapse" paper is now described as its author describes it (begun as a joke, mostly written by an AI, with serious mistakes); GPT-4's report does name its data in broad terms; the best-of-n formula is no longer attributed to tuning; SWE-bench holds feature requests as well as bug reports; the popular wording of Goodhart's law is credited to Marilyn Strathern's paper; one-step image models exist, so the blur is a property of this kind of training and not of answering in one step.

Read through a search index because the site refuses scripts: the International Energy Agency's figures for 2025 and 2030, the Federal Trade Commission's advice on voice cloning, and the full text of Hoes and Gilardi 2025 (10,800 participants). The two Nature links were confirmed through Crossref.

Not verified:

- Many of the newer papers were checked against their abstracts and the passages quoted, not read in full.
- The Trade Commission page returned 404 to a script, although search engines list it. Open it once in a browser.
- The 1785 date for Condorcet's jury theorem is from general knowledge. The page it links to exists.
- No figure has been tried on a physical phone, in Safari or Firefox, or with a screen reader.

Will go stale soon: the copyright cases (status given as of December 2026), METR's doubling time, the energy per prompt, and the training-data stock estimate.
