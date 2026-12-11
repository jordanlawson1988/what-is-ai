# Content guide

How the teaching text and figures are written. These rules came out of Jordan's feedback over many rounds, so treat them as settled unless he changes them.

## The reader

Someone new to AI who wants to understand it end to end and is willing to go deep. The 101 level has to work for a person with no maths. The 301 level has to satisfy a graduate student. Nobody should need to read the 301 to follow the next chapter.

## Shape of a chapter

- **Title.** The technical name, with a plain phrase in parentheses when the name alone would lose a beginner.
- **101, the core idea.** One lead paragraph that states the idea plainly, a figure the reader can move, two to four paragraphs that say what to try and what it shows, and a sources line.
- **201, the working detail.** A worked example with real numbers, the algebra, the terms a practitioner uses, tables of real figures, and often a second figure.
- **301, theory and debate.** What can be proven, what the research found, and a closing "Points and counterpoints from the research" list. Each entry is a real disagreement with papers on both sides and an honest statement of where it stands.

## Accuracy

- Accuracy outranks tone, brevity and style. Use the real term, then explain it.
- Say only what the source supports. "Probing studies suggest a rough trend" is better than "early layers handle grammar".
- Date anything that will go stale: spending figures, largest model sizes, benchmark results, who governs a standard.
- Attribute discoveries carefully. The 1986 backpropagation paper popularized the method and did not invent it.
- When the field disagrees, say so, and put it in the 301 debates.
- If you could not verify something, leave it out or record it in `docs/FACT-CHECK.md`.

## Figures

- Compute for real wherever possible: train the tiny network, run the merges, do the arithmetic.
- When a figure uses invented or hand-placed values, the caption says so in plain words.
- A caption states what the axes or shapes mean and where any real numbers came from.
- Give every canvas an `aria-label` that describes what a sighted reader sees.
- Colour has fixed meanings across the page: blue is weights, yellow is output, red is loss, green is step size, brown is negative values and high ground.

## Voice

Plain, direct and concrete. Short sentences are fine. Analogies are welcome as long as they are correct.

Do not write about the page itself. No "this guide will", no "a university course would", no "as promised", no restating what a section is for. Start teaching.

Exception: the "A note from Jordan" block near the top of the page is Jordan's personal statement in his own words. Do not edit, shorten or reword it, and do not apply the writing rules to it.

### Never

- Em dashes. Middle-dot separators.
- "It's not X, it's Y" and "This isn't about X, it's about Y".
- Runs of clipped fragments ("Fast. Simple. Proven.").
- Rhetorical-question headings.
- Summary or "in conclusion" paragraphs that repeat the section.
- All-caps labels and small labels stacked above headings.
- These words: delve, leverage (as a verb), robust, seamless, holistic, synergy, journey and landscape as metaphors, unlock, supercharge, elevate, empower, foster, underscore, pivotal, crucial, streamline, game-changer, "at its core", "it's worth noting", "dive in", "unpack".

### Prefer

- Names, numbers and dates over abstractions.
- Lists only for things that really are lists. Lists do not need exactly three items.
- Sentence case in headings and buttons.
- A button label that says what will happen: "Merge the most frequent pair", "Train", "Start over".

## Sources

- Link the paper, textbook or primary page next to the claim.
- For arXiv papers link the abstract page.
- Prefer original papers and official pages to news coverage and blogs.
- The people appendix gives each person one reliable page and states whether they are living, with the month it was checked.
