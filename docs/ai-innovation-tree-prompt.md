# Scratchpad · AI Innovation Tree

Implement this redesign in the existing Scratchpad repository. Act as the frontend engineer, interaction designer and technical editor. Inspect the working app first, verify the sources below, then build, test and refine the working experience. Preserve unrelated changes. Deliver the implementation and its tests in the repo. Do not deploy.

**The experience to build** — Open the explorer and see a single line become the 2017 Transformer. Scroll a little and watch it split into different research directions. Enter any discovery, examine what changed and who did it, then follow the idea down to a computation you can change. Zoom back out and find the same branch under your cursor.

**Every branch begins with a question.** Let the learner see what failed, who tackled it, which work they drew from, what they changed and how well it worked. In each company’s history, make it possible to compare successive designs all the way down to the changed operation and its evidence.

The defining demonstration is a learner who starts at 2017, inspects why a decoder cannot peek ahead, comes back to the tree, follows attention into grouped-query attention in 2023, and can explain which memory it saves. Design the whole site around that journey.

## 1. Fit the existing app

- Keep React 18, TypeScript, Vite, Tailwind 4, React Router 6 HashRouter, Framer Motion 11, KaTeX, Lucide and Vitest. Prefer native scrolling, SVG paths, accessible HTML controls and the motion tools already installed. Keep static hosting and the existing base path working. No server, API keys or live model calls required.
- Start in `src/App.tsx`. The active explorer is `src/features/transformer-world/TransformerWorldPage.tsx`. Keep its scene graph, inspector, labs and deterministic calculations. Add a sibling `src/features/innovation-tree/` for the timeline, data, layout, camera, evidence views and tests. Reuse the math in `src/features/transformer-explorer/math/`. Avoid forking the dormant explorer UIs or mounting a second router.
- Rename the visible **Learning Explorer** tab to **AI Innovation Tree**. Update Navbar, Footer, HomePage, relevant dialogue, page titles and README together. Keep Experiments as the home page. In the hero keep the personal headline and voice, tighten vertical spacing, and replace the repeated explorer promotion with a small live preview of the first fork and one “Explore the tree” action. Preserve experiment search, filters, source links, learning order and direct lab URLs. Respect hidden experiment metadata. Never hand-edit generated manifests.
- Carry the existing black graph paper, warm white type, lime `#c8ff00` and geometric robot through the site. Use Space Grotesk for titles, Inter for reading and JetBrains Mono for dates, dimensions and values. Let lime mark the active route. Use muted branch accents plus shape and text, generous space, crisp lines and readable contrast. No stock AI imagery, decorative particle fields, dashboard card grid or heavy glowing effects.

## 2. Choreograph the opening

Open bare `#/explorer` on a sparse, immediately interactive stage below the header. On first entry per session, run one continuous sequence lasting about 1.8 seconds.

| Time | What the learner sees |
| --- | --- |
| 0–400 ms | A tiny lime point appears on the grid. “Welcome to AI Innovation” resolves above it. |
| 400–950 ms | The point draws one short vertical stem. The title settles into a small running header. “12 June 2017 · Paper posted” comes into focus. |
| 950–1450 ms | The point opens into **Transformer** with a tiny two-stack diagram. Show “Attention Is All You Need” and “Vaswani et al.” with a source link. |
| 1450–1800 ms | Scratchman looks at the node. Reveal “Open model” and “Scroll to follow the branches ↓”. Only the first short fork peeks into view. |

Use the real root node throughout. Its two-stack glyph should become the diagram when opened. The viewer can scroll, tap, press a key or choose Skip immediately. Finish into the correct state without eating the initiating input. Coordinate with `IntroContext` and `GlitchIntro` so there are never two consecutive splash screens. Skip the welcome for deep links, Back, reload after first viewing and reduced motion. Offer Replay in the tree controls. Never auto-scroll the reader.

## 3. Make time a single branching drawing

- Time runs from top to bottom. Normal document scroll advances through the years and scrolling back reverses the reveal. Use a thin vertical trunk, shaped forks and clearly anchored topic paths. A growth tip follows scroll position. Keep nearby context visible, even behind the growth tip. Show year boundaries and an unobtrusive sticky year selector. Allow jumps by year, search by paper, alias, author or organization, focus one topic, and reset. All controls must operate on the same data.
- In 2018, send the generative decoder path left to GPT and the encoder path right to BERT. Label these as parallel uses of the Transformer. In later years let new topics emerge where evidence exists. In 2023, selecting LLaMA should illuminate its earlier RMSNorm, SwiGLU and RoPE connections with direct links back to those papers. Choosing one should take the learner to its actual date with a clear return path.
- Organize by **model families**, **attention and model components**, **training and reasoning**, **vision and multimodality**, **interpretability**, **inference and serving**, **agents and tools**, and **evaluation**. Give each event a primary location and searchable secondary tags. Use few lanes at a time. Cluster crowded topic/year groups into a labelled fork with a real count that expands in place. Keep the active item anchored when the layout changes.
- Treat time, topical grouping and documented influence as different relationships. The trunk shows chronology. A colored fork groups related work. Draw an arrow only for a sourced relationship such as “uses”, “extends” or “evaluates”. Reveal secondary links on selection and label them. Never imply that sequence alone proves descent. Provide a tiny legend. A model can combine several earlier innovations without being duplicated.
- Render deterministic paths from measured node positions. Sort dates, give collisions more vertical space, reserve label widths, and remeasure after fonts and viewport changes. Keep a stable primary path when filtering. Use native buttons or links for targets over decorative SVG. Provide a synchronized chronological text view with the same deep links and filters. Avoid an uncontrolled force layout or a wall of simultaneous labels.
- On desktop the drawing owns the viewport. Keep the toolbar slim. Each resting leaf needs only its date, short name, one-line change and compact credit. On narrow screens move the trunk toward the left, stagger short forks to the right and collapse the filters into a sheet. Preserve visible branching at 360 px. No sideways page scroll, pinch requirement or hover-only disclosure.

## 4. Zoom into the thing the learner chose

Measure the selected node's on-screen bounds. Animate that exact glyph into the destination diagram, moving the camera around the chosen point. Keep the title and highlighted path continuous while nearby detail fades. Aim for 450–650 ms entering a model and 250–400 ms entering a block. Reverse back to the measured source. Replace the generic scale-in on the keyed page in `src/styles/index.css` for these transitions. A centered fade on every click loses the spatial connection.

Use a single interruptible transition controller. Rapid selections, resize, Escape and Back must cancel or retarget cleanly. Keep labels crisp at the destination. Avoid nested scroll traps. On mobile open details full-width with a reachable Back action. Restore keyboard focus and the selected node's viewport offset on return.

- `#/explorer` opens the tree. `#/explorer?event=transformer-2017` opens the actual architecture immediately. Other event IDs open the appropriate model, method, system or evaluation view. Keep the source and credits accessible from every depth.
- Support `#/explorer?event=transformer-2017&node=attn-dot-product` and existing `?node=transformer`, all previous scene IDs and `?chapter=bpe`, `?chapter=attention`, `?chapter=rope`. Allow valid old URLs to enter their original scene directly. Unknown IDs should give a useful recovery link.
- Derive the active scene from the route, including history navigation. Replace the current mount-only query parsing and blanket `setSearchParams({ node: sceneId }, { replace: true })` behavior. Push intentional drill-downs. Use replace for normalization or transient filter updates. Keep scrolling out of browser history. Store the origin event, scroll offset, filter state, selected head, edits and open inspector at the right scope so Back and Forward restore them. Keep direct links usable with deterministic defaults.
- Offer breadcrumbs such as **Tree › 2017 Transformer › Decoder › Masked attention › Head 1 › Score › Dot product**. Zoom out one level with Escape outside editing controls. Close an active dialog first. At the root, “Back to tree” returns to the same branch. Cross-links must remember where the learner actually came from.

## 5. Finish the entire Transformer

Rebuild `scenes/ArchitectureScene.tsx` around the original [paper, Figure 1 and §3](https://arxiv.org/pdf/1706.03762). Draw an original, readable schematic. Source on the left and shifted target on the right. Make residual bypasses, the encoder memory path, direction of data flow and the repeated layer boundaries unambiguous. Embeddings and final output projection sit outside the repeated stacks.

**Every visible computational block opens.** Replace all overview-only readouts and update stale copy in `sceneGraph.ts`. Both stacks expand. Each repeated block opens with its actual side, layer and input. Reuse computation components with context-specific values. Each operation must offer an explanation, tensor shapes, an adjustable example, a visible result, a source and a testable prediction. End a path at a scalar, a primitive operation or an explicit check. No disabled boxes posing as deep dives.

| Select | The next thing to explore |
| --- | --- |
| Source or shifted target | Inspect token IDs and embedding lookup, scaling by √d_model, the start token and which target each row predicts. |
| Position encoding | Select a position and even/odd dimension. Compute the angle, sine or cosine and the coordinate added to the embedding. |
| Encoder self-attention | Trace Q, K and V from source states. Inspect a full attention row with no future mask. |
| Decoder masked self-attention | Split into heads, open a score, expand the products, scale, apply the causal mask, inspect stable softmax and sum weighted values. Concatenate heads and multiply by W_O. |
| Cross-attention | Highlight decoder queries and encoder keys/values simultaneously. Use unequal target and source lengths so the T × S scores are visible. |
| Each Add & Norm | Trace the residual sum, per-token mean, variance, epsilon, normalization, scale and bias. Show post-norm for 2017. |
| Both feed-forward blocks | Follow one token through linear + bias, ReLU and linear + bias. Edit a neuron and follow its effect on the output. |
| Vocabulary projection and softmax | Select one logit, trace its dot product, inspect the probability denominator and show the resulting next-token distribution. |

Keep two settings explicit. **Paper configuration** shows six layers per stack, width 512, eight heads, head width 64 and FFN width 2048. **Tiny numerical demo** uses seeded teaching weights, clearly labelled as untrained. Retain the existing four-token “The cat sat down” attention example with width 4 and two heads. Extend the engine with a separate source sequence for cross-attention and a consistent end-to-end tiny forward trace. Label any isolated example that uses different data. Show exact operations using unrounded internal values. Reset restores the seed. Never display a fabricated translation or learned behavior from random weights.

A required interaction is to select “sat”, try to attend to the later “down”, and see a finite raw score become −∞ after masking and 0 after softmax. Change the future token. Earlier decoder outputs must stay unchanged with fixed encoder memory. Now change an allowed value and highlight all affected downstream numbers. Show the formula, the substituted numbers and the result together. Mark manual Q/K overrides so a learner can tell when they diverge from a projection.

Keep BPE as preprocessing. Preserve the live merge and code-versus-prose comparison. Preserve RoPE's rotation and relative-shift test as a later development. Add **Compare with a modern decoder** using the existing `runForwardPass` and `forwardWithKVCache` where appropriate. Highlight which blocks disappear, move or change. Keep RMSNorm, SwiGLU, RoPE, grouped KV heads and optional sparse experts out of the 2017 schematic. Identify the modern example as a teaching configuration.

## 6. Explain every decision from the original need to the evidence

**Start with the problem.** Every dated event, model version, method, component, operation and experiment needs its own question and an answer grounded in that specific case. The first frame of the 2017 model must show the architecture immediately, with its question above it and the relevant path lit. A learner who selects a later milestone should first see the previous design encounter a concrete limitation. The historical question stays visible as they change the design.

### Follow one team over time

Click a team name to focus its dated releases on the same tree. Keep outside contributors visible where their work enters the design. Select two versions to compare. Start with the documented predecessor, allow any relevant earlier baseline, and explain why the comparison is appropriate. If there is no documented predecessor, use a clearly labeled contemporary comparison. Include a variant selector whenever sibling models differ. Distinguish the architecture, training recipe, dataset, inference software, evaluation and product interface.

Show the earlier and later designs in aligned diagrams. Give unchanged parts a quiet outline. Label each actual **addition**, **removal**, **replacement** or **retained choice** in words. Let the learner scrub between versions, freeze either one and select an individual change. A “What changed?” list should highlight the exact blocks, data paths or training stages in both diagrams. On mobile toggle the diagrams in place while keeping the selected component fixed.

Give each change its own story, even when one release contains several changes. For example, Llama 2’s longer context, training data and attention changes need separate explanations and evidence. Provide three ways to continue from the same selected component.

- **Earlier work** travels back to the researcher or team, original paper, problem and mechanism. Show the cited passage location in the adopting work alongside the original source. Explain exactly what was reused, changed or omitted.
- **Inside the change** opens the implementation, including how it connects to adjacent components and why it sits there.
- **What happened next?** highlights documented adopters, competing solutions and unresolved problems. Let the learner return to the same release, variant and highlighted block after any detour.

A date slider can restrict the view to evidence public at the selected date. Show later discoveries separately as hindsight. Mark public announcement, paper, code and deployment dates individually where known. Do not invent a date for an internal decision.

### Questions every change must answer

Reveal these in context as a short guided path rather than a large form. Show a plain-language answer immediately, with technical detail and citations available one step deeper. Let experienced readers jump directly to any answer.

| Learner question | What the experience must show |
| --- | --- |
| What were they trying to do? | The users, task, operating conditions and requirement at the time. Identify the specific constraint, such as memory at a stated context length. Give a numerical target only if documented. |
| Why was the old design insufficient? | Reproduce one bottleneck or failure in the predecessor. Name the responsible step, show its input, and explain how the problem grows. |
| Who had already worked on this? | Credit the people and their organizations at the time. Distinguish explicit adoption, modification, comparison, citation for background and similar independent work. Attach a source to each relationship. |
| What choices did the team have? | Show what it actually tested, which alternatives it discussed and what it said about the decision. Explain rejected options only where the source does. Label other plausible options as teaching comparisons. |
| What exactly did they implement? | Place the old and new mechanism in the complete system. Trace the same input through each. Show configuration, tensor dimensions or state transitions, pseudocode, and a pinned file and symbol when official code is available. |
| Why does this change help? | Connect a specific operation to the original constraint. Let the learner change one variable, predict the result and check it. Identify what stays fixed. |
| What did they gain or lose? | Show baseline, new result, units, direction, absolute difference, evaluation conditions and source locator. Include regressions, costs and failure cases. State whether evidence comes from an isolated change, several simultaneous changes, a theoretical calculation or a simulation. |
| Did it meet the requirement? | Match the original goal to the evidence. Use “met”, “partly met”, “missed” or “unknown” with a reason. If the goal was qualitative, describe the evidence in words. End with the next unresolved question. |

Use the team's own stated rationale where available. **“The team did not publish why it chose this option”** is an acceptable finding. Follow it with what can be verified. Label a technical inference as an inference. A bibliography entry alone establishes a citation. It cannot establish that a team implemented an idea or chose it for a specific reason. Keep unknown internals visibly unknown. Do not call a whole-model improvement the gain from an individual block without an appropriate controlled comparison.

### Keep going inside every block

Allow the learner to ask **Why is this here?**, **What would happen without it?**, **Show the calculation** and **Where is the evidence?** at each applicable level. Preserve the parent question and indicate exactly which part of it the current step answers. Each further click must reveal a new mechanism, piece of evidence or observable test. Avoid repeating an abstract with more words. Use the same underlying traces across levels so edits stay consistent.

For example, follow **Llama 2 70B → attention → shared keys and values → one query group → one cached token → one scalar → byte count**. At the scalar, explain its meaning, where it comes from, its storage type and how many copies exist. Let the learner edit the number of heads and watch the total change back at the model level. Then open the evidence to distinguish what the learner computed from what Meta measured.

For a benchmark, follow **evaluation gap → task → initial state → attempted solution → verifier → failing assertion → score contribution**. For training, follow **behavioral failure → dataset example → objective → loss term → gradient → update → held-out result**. For a tool system, follow **integration problem → protocol → request → field validation → action → result → failure recovery**. End when the learner can inspect the smallest meaningful operation and check its result, or when the next fact is genuinely undisclosed. Do not add empty zoom levels.

### Four worked examples for the implementation

Apply this level of specificity to every published branch. The numbers below come from the linked publications. The interactive exercises are original teaching examples.

**1. Transformer · Why did the researchers want to remove recurrence?**

- In translation, a recurrent layer depends on the previous hidden state. Show four tokens waiting for one another, then reveal the parallel work possible when all training inputs are available. Link [Bahdanau, Cho and Bengio](https://arxiv.org/abs/1409.0473) as earlier attention work in a recurrent system.
- Open [Vaswani et al., §§1–4 and Tables 1–2](https://arxiv.org/pdf/1706.03762). Trace self-attention, position information and the decoder mask. Change sequence length and show both the reduced sequential dependency and the quadratic count of dense attention scores. Autoregressive generation still proceeds token by token.
- On WMT 2014 English to German, show 26.36 BLEU for the listed ConvS2S ensemble, 27.3 for Transformer base and 28.4 for Transformer big. The big model led that ensemble by 2.04 BLEU. The table compares complete systems. It does not isolate the effect of removing recurrence.
- Next question — if all token pairs need scores, what happens to memory as context grows?

**2. Meta · Why choose GQA instead of a single KV head for larger Llama 2 variants?**

- Show [LLaMA §2.2](https://arxiv.org/pdf/2302.13971) alongside [Llama 2 Table 1 and Appendix A.2.1, Table 18](https://arxiv.org/html/2307.09288v2). Larger batches and longer contexts grow the cache. Trace [Shazeer's MQA](https://arxiv.org/abs/1911.02150) and [Ainslie et al.'s GQA](https://arxiv.org/abs/2305.13245) to the specific alternatives Meta considered.
- Animate the authors' eight-A100 setup. A single KV head is hard to distribute by head across eight GPUs. Show replication and batch splitting as alternatives, then distribute eight KV heads. Meta cites its experiments and ease of scaling as reasons for choosing GQA for the reported 34B and 70B configurations. Distinguish the 34B research configuration from the initially released 7B, 13B and 70B sizes. Keep 7B and 13B on MHA.
- Open the actual comparison. The team trained approximately 30B-parameter variants for 150B tokens each, adjusting feed-forward width to keep parameter totals similar. On zero-shot TriviaQA, exact match went from 44.7 for MHA to 46.2 for GQA, with MQA at 42.8. On zero-shot BoolQ, accuracy fell from 71.0 for MHA to 69.4 for GQA. Label these as ablation results. Do not transfer them to the released 70B model.
- Let the learner switch from this evidence to the small cache calculator below. Ask why the smallest theoretical KV tensor might fail to give the best serving setup.

**3. Mistral AI · How can a model use more capacity without running every weight on every token?**

- Compare [Mistral 7B](https://arxiv.org/pdf/2310.06825) with [Mixtral §§2–3 and Table 2](https://arxiv.org/pdf/2401.04088). Highlight the feed-forward path. The authors explicitly compare their approach to [GShard](https://arxiv.org/abs/2006.16668). Explain the difference between replacing every other feed-forward block and replacing all of them, as well as the different second-expert selection rules.
- Open a router, inspect eight logits, retain the top two, normalize their weights, run two SwiGLU experts and sum the weighted outputs. Change one logit enough to swap the second expert. Track expert load over several tokens.
- Show approximately 47B total and 13B active parameters per token. Keep the full weight storage, routing and memory traffic visible. Under the authors' five-shot MMLU evaluation, Mistral 7B scored 62.5% and Mixtral 8x7B scored 70.6%, a difference of 8.1 percentage points. This comparison cannot attribute all 8.1 points to routing or predict a wall-clock speedup.
- Next question — what happens when too many tokens choose the same expert?

**4. FlashAttention · Why can doing more arithmetic take less time?**

- Start with the same attention formula. In [Dao et al., §3.1, Algorithm 1 and Figure 2](https://arxiv.org/pdf/2205.14135), the bottleneck is moving data between GPU memory levels. Show the original full score matrix, tiled computation, running maxima and normalization, then backward recomputation. Link [Milakov and Gimelshein](https://arxiv.org/abs/1805.02867) as cited work on online softmax normalization.
- Compare forward plus backward attention on the paper's A100 example with sequence length 1,024, head width 64, 16 heads and batch size 64. Arithmetic rose from 66.6 to 75.2 GFLOPs. High-bandwidth memory traffic fell from 40.3 to 4.4 GB and runtime fell from 41.7 to 7.3 ms. This measures the attention operation under that workload. It gives no universal end-to-end speedup.
- Let the learner change tile size on a small matrix and check the output against dense attention within a stated tolerance. Label the traffic model as a simulation. End by asking which costs still grow quadratically.

### Interactions across the curriculum

Opening any leaf should answer “What was the limitation?”, “Who changed what?”, “How does it work?” and “Where does it still fail?” Start with one plain-language sentence and a visual that changes with input. Put derivations, code, limitations, original evidence and related work one level deeper. Use focused reusable views for models, techniques, systems, protocols and benchmarks. A paper link alone is insufficient. Every displayed node needs a working interaction specific to its subject. Every displayed diagram block must lead to real detail.

**Example of the desired depth — GQA.** Start with eight query heads and eight KV heads. Let the learner choose eight, two or one KV heads and watch the wires regroup. Compute the uncompressed KV tensor size in bytes as `2 × layers × batch × cached tokens × KV heads × head width × bytes per element`. With one layer, batch one, 1,024 tokens, width 64 and two-byte elements, the values are 2 MiB, 512 KiB and 256 KiB. Label them as estimates excluding overhead. Verify cached versus full-prefix logits *within the same configuration*. Changing KV grouping changes the model. Do not infer an equal speedup or identical predictions across configurations. Link to [GQA §2](https://arxiv.org/pdf/2305.13245).

Use the user's learning topics as exercises associated with relevant leaves. Keep project tasks off the historical trunk. Include the question, input or control, expected property and a way to check it. Link to working experiments where available.

- **Architecture** — compare token counts, measure FFN parameters with explicit width and bias assumptions, or route top-k experts and compare total parameters, active parameters and per-expert load.
- **Training and reasoning** — distinguish train and validation loss, examples and held-out tasks, demonstrations and preference pairs. Let learners find a false positive in an exact-match or test-based reward. Show sample size and limitations.
- **Multimodal and interpretability** — trace patch shapes through a projector, inspect intermediate logits, patch activations in paired examples, compare probes against controls, and distinguish correlation from intervention. Treat steering as a measured experiment with side effects.
- **Agents and evaluation** — step through a bounded tool loop, inspect a test failure, checkpoint and resume a toy session, compare regressions, timeouts and cost per success. Illustrate approval and cancellation with local examples. Do not execute arbitrary code or connect real accounts.
- **Systems** — simulate block allocation, prefix reuse and draft verification. Compare routing with always-cheap and always-strong baselines. Separate time to first token, throughput, p95 and cost. Explicitly label simulations. Require compatible model state for any cache reuse demonstration. Avoid claims of general cross-model KV transfer.

Distinguish **computed here**, **illustrative simulation** and **reported by the authors** next to the output. Use only real results for benchmark claims and include version, workload, hardware and uncertainty where relevant. If a model is closed, show public evidence and a clear “Architecture undisclosed” note for missing details. Provide a documented interaction such as comparing published capabilities. Never reverse-engineer an imagined architecture from a product name.

## 7. Make Scratchman move as one character

Keep one `GlobalScratchman` mounted across routes. Refine the existing angular SVG, visor, antenna, chest mark and dry humor. Work in `src/components/GlobalScratchman.tsx`, `src/context/ScratchmanContext.tsx`, `src/content/scratchmanDialogue.ts` and the shared styles. Do not mount the older local mascot.

- Give the outer wrapper one fixed origin. The current CSS alternates left and right positioning, swaps flex direction and changes bubble width. Replace this with measured x/y transforms using motion values and a damped spring. Start near stiffness 180, damping 27, mass 1. Retarget from the current position and velocity. Keep the robot independent of the bubble's dimensions. Use inner groups for eye gaze, arm rotation, blink and a subtle 2–3 px idle movement so they do not overwrite travel transforms.
- Choose a safe dock from the viewport, selected node, toolbar, inspector and mobile safe areas. Recompute on resize and when navigation settles. Avoid oscillation near boundaries. During fast scrolling stay docked and quiet. When the reader pauses, look toward the current fork. On focus or selection, turn and point toward the actual target. On zoom, tuck away the bubble, glide to a safe corner and settle before speaking. Never cross in front of a calculation in progress.
- Let Scratchman ask the selected milestone’s question once. After a prediction, point to the measured or calculated result. Offer “Why this choice?”, “Who tried it earlier?” and “What did it cost?” as contextual actions. Keep messages short and contextual. At the root, “Open the Transformer or scroll to see what changed.” At a masked cell, “Try changing ‘down’. Watch the row for ‘sat’.” On LLaMA, “Follow the three lines back to the papers.” Never repeat dialogue on every scroll pixel or hover. Celebrate a completed check once.
- Reserve bubble space before text appears. Cancel stale typing, timers and gestures on change. Replay must work on the first line. Announce a complete line once to screen readers. Keep mute, hide, restore and dismissal accessible even when silent. Preserve saved preferences. Never let the GitHub prompt interrupt the welcome, cover a formula or appear merely because someone scrolled.
- On phones default to a compact dock with an optional bubble. Protect form fields, sheets, keyboard and bottom controls. Reduced motion removes travel, zoom, typing, pulsing, blinking and staged reveals while keeping all content and navigation available.

## 8. Keep history auditable

Use a typed, locally stored catalogue independent of the UI and the mathematical scene graph. Suggested records are **work** (stable ID, title, aliases, people, organizations at the time, topic, type, summary, limitation, interactive scene), **event** (work ID, event kind, date, precision, reference), **source** (title, URL, version, section or table and last checked), and **relationship** (from, to, verb, evidence and locator). Record sources for claims as well as dates. Validate IDs and references at build or test time.

Add a **decision record** for each change. Link the event and exact variant to its question, requirement, previous design, failure, alternatives, stated rationale, prior work, changed components, trace, evidence, trade-offs, remaining question and later adopters. A component can have different reasons for use in different models. Store shared mechanisms once and keep those reasons attached to each adoption. Keep the decision, comparison and focused component addressable by URL. Preserve their state through Back and Forward.

For every quantitative claim store the metric and direction, baseline and comparison IDs, both values, units, evaluation protocol, conditions, evidence type, source and exact locator. Compute differences from the values. Show differences between percentages in percentage points. If protocols differ, show separate results with an explanation and suppress a misleading delta. If no public measurement exists, state what is missing and offer a testable prediction. Never generate a number to fill the space.

Start the visible story in June 2017. Give the root an optional “Earlier ideas” disclosure for [attention in neural translation](https://arxiv.org/abs/1409.0473), [BPE applied to neural translation](https://arxiv.org/abs/1508.07909), [LayerNorm](https://arxiv.org/abs/1607.06450) and [sparsely gated MoE](https://arxiv.org/abs/1701.06538). Explain their earlier context. AI and attention already existed.

Credit researchers alongside labs and universities. On the Transformer, expand the full eight-author list from the paper and preserve its affiliation notes. Distinguish the team proposing a method from the organizations later using it. For example, [LLaMA §2.2](https://arxiv.org/pdf/2302.13971) names the earlier work behind RMSNorm, SwiGLU and RoPE. Cite that section for the adoption links and the three original papers for their respective contributions.

Use the following 55 dated sources as a research starting set. Each date is the arXiv v1 submission date or the date on the linked first-party post. Treat these as different event types. Verify the full text and contemporaneous affiliation before writing production copy. Check first-party release dates separately. Link multiple records for one work, such as the Mixtral announcement and paper. Avoid backdating later revisions. If priority is disputed, say exactly which public event the source establishes. The questions are editorial starting points. Answer each one with verified evidence and add deeper questions for each of its components. They are not quotations from the researchers. The last column proposes a teaching interaction, independent of the authors' reported results.

Expand the catalogue with additional verified work from companies, universities, independent researchers and open-source teams through the implementation date. Cover the listed research directions and provide search by contributor. Publish the actual scope, coverage date and gaps. Never label a selection as every AI breakthrough. Make adding a new sourced milestone possible without editing layout code.

| Public date | Source | Short credit | Opening question | Interaction to build |
| --- | --- | --- | --- | --- |
| 2017-06-12 | [Transformer](https://arxiv.org/abs/1706.03762) | Ashish Vaswani et al. | Why did training a translation model one position at a time become a bottleneck? | Trace one translated token through both stacks. |
| 2018-06-11 | [GPT research post](https://openai.com/index/language-unsupervised/) | OpenAI | How could a model use abundant unlabeled text when each task had few labels? | Follow generative pretraining into supervised fine-tuning. |
| 2018-10-11 | [BERT](https://arxiv.org/abs/1810.04805) | Jacob Devlin et al. | Why would a word representation need context from both sides at once? | Reveal left and right context around a masked token. |
| 2019-09-17 | [Megatron-LM](https://arxiv.org/abs/1909.08053) | Mohammad Shoeybi et al. | How could a team train a Transformer too large to fit on one GPU? | Split a matrix multiply across two devices and show the communication. |
| 2019-10-16 | [RMSNorm](https://arxiv.org/abs/1910.07467) | Biao Zhang & Rico Sennrich | Which part of LayerNorm could be removed while keeping training stable? | Toggle mean subtraction on the same input vector. |
| 2019-11-06 | [Multi-query attention](https://arxiv.org/abs/1911.02150) | Noam Shazeer | Why keep loading different keys and values for every head at each decoding step? | Share a single K/V pair of heads across queries. |
| 2020-02-12 | [SwiGLU](https://arxiv.org/abs/2002.05202) | Noam Shazeer | Could a learned gate make a feed-forward block more useful at a similar parameter budget? | Inspect the gate and compare parameter budgets with a ReLU FFN. |
| 2020-05-22 | [RAG](https://arxiv.org/abs/2005.11401) | Patrick Lewis et al. | How could a model consult new evidence without retraining all its weights? | Change the retrieved passage while holding the question fixed. |
| 2020-05-28 | [GPT-3](https://arxiv.org/abs/2005.14165) | Tom B. Brown et al. | Could a model learn a new task from examples in its prompt without a weight update? | Compare zero, one and several in-context demonstrations. |
| 2020-10-22 | [Vision Transformer](https://arxiv.org/abs/2010.11929) | Alexey Dosovitskiy et al. | Could an image be broken into a sequence that a Transformer could process? | Cut an image into patches and project one patch. |
| 2021-01-11 | [Switch Transformer](https://arxiv.org/abs/2101.03961) | William Fedus et al. | How could a model add expert capacity while keeping routing simple and cheap? | Route one token to a single expert and track load. |
| 2021-02-26 | [CLIP](https://arxiv.org/abs/2103.00020) | Alec Radford et al. | How could natural language replace a fixed list of image classes during training? | Compare image and text similarities in a toy batch. |
| 2021-04-20 | [RoFormer and RoPE](https://arxiv.org/abs/2104.09864) | Jianlin Su et al. | How could an attention score reflect the distance between tokens as their positions change? | Rotate Q and K, then shift both positions equally. |
| 2021-06-17 | [LoRA](https://arxiv.org/abs/2106.09685) | Edward J. Hu et al. | Why store and train a full copy of a model for each downstream task? | Change rank and count trainable parameters. |
| 2021-07-07 | [Codex and HumanEval](https://arxiv.org/abs/2107.03374) | Mark Chen et al. | How can we tell if generated code works when many correct solutions look different? | Distinguish code similarity from tests passing. |
| 2022-01-28 | [Chain-of-thought prompting](https://arxiv.org/abs/2201.11903) | Jason Wei et al. | Why might showing intermediate steps help on a problem that requires several operations? | Compare worked examples and direct answers on held-out problems. |
| 2022-02-10 | [ROME and causal tracing](https://arxiv.org/abs/2202.05262) | Kevin Meng et al. | Which internal activations actually affect the recall of a fact? | Corrupt an input and restore one activation at a time. |
| 2022-03-04 | [InstructGPT](https://arxiv.org/abs/2203.02155) | Long Ouyang et al. | Why might predicting text well still produce an answer the user did not ask for? | Separate demonstrations, rankings, reward modeling and policy updates. |
| 2022-03-29 | [Chinchilla](https://arxiv.org/abs/2203.15556) | Jordan Hoffmann et al. | With a fixed training budget, when is more data a better investment than more parameters? | Compare model size and training tokens under a compute budget. |
| 2022-05-27 | [FlashAttention](https://arxiv.org/abs/2205.14135) | Tri Dao et al. | How could attention run faster while doing more arithmetic? | Compare tiled and materialized attention outputs and memory traffic. |
| 2022-10-06 | [ReAct](https://arxiv.org/abs/2210.03629) | Shunyu Yao et al. | How could a model revise a plan when a tool returns unexpected information? | Step through a tool choice, observation and next action. |
| 2022-11-16 | [HELM](https://arxiv.org/abs/2211.09110) | Percy Liang et al. | Which failures disappear when a leaderboard reports only average accuracy? | Compare two metrics for the same evaluation scenario. |
| 2022-11-30 | [Speculative decoding](https://arxiv.org/abs/2211.17192) | Yaniv Leviathan et al. | Can a large model check several proposed tokens at once and preserve its output distribution? | Step through draft generation and target verification. |
| 2022-12-15 | [Constitutional AI](https://arxiv.org/abs/2212.08073) | Yuntao Bai et al. | How could explicit principles guide revisions and preferences with less human labeling? | Follow a critique, revision and preference step. |
| 2023-02-27 | [LLaMA](https://arxiv.org/abs/2302.13971) | Hugo Touvron et al. | Why spend more on training a smaller model if it will answer many requests? | Trace the earlier methods combined in a decoder. |
| 2023-03-14 | [Tuned lens](https://arxiv.org/abs/2303.08112) | Nora Belrose et al. | Why can a final output head misread an intermediate layer? | Compare intermediate predictions with and without a learned translator. |
| 2023-04-17 | [LLaVA](https://arxiv.org/abs/2304.08485) | Haotian Liu et al. | How could a language model follow instructions about an image? | Trace projected image features into language-model inputs. |
| 2023-05-02 | [Sparse probing](https://arxiv.org/abs/2305.01610) | Wes Gurnee et al. | Can a small subset of neurons reveal a feature that is hard to see in one neuron? | Change probe sparsity and inspect held-out performance. |
| 2023-05-22 | [Grouped-query attention](https://arxiv.org/abs/2305.13245) | Joshua Ainslie et al. | Can groups of queries share cached state without pushing every query through one KV head? | Move from eight KV heads to two and then one. |
| 2023-05-29 | [DPO](https://arxiv.org/abs/2305.18290) | Rafael Rafailov et al. | Can preference pairs train a policy without a separate reward-model training stage? | Inspect the preferred and rejected response log ratios. |
| 2023-07-18 | [Llama 2](https://arxiv.org/abs/2307.09288) | Hugo Touvron et al. | Why did Meta choose grouped attention for its larger variants and how did it test the choice? | Compare the published model configurations by size. |
| 2023-09-12 | [PagedAttention and vLLM](https://arxiv.org/abs/2309.06180) | Woosuk Kwon et al. | Why can a server run out of usable cache space while memory is still free? | Allocate KV blocks as sequences grow and finish. |
| 2023-10-10 | [SWE-bench](https://arxiv.org/abs/2310.06770) | Carlos E. Jimenez et al. | What does a repository issue test that a standalone coding exercise misses? | Inspect an issue, repository state, patch and regression tests. |
| 2023-10-10 | [Mistral 7B](https://arxiv.org/abs/2310.06825) | Albert Q. Jiang et al. | How can local attention limit cache growth while information still travels across layers? | Move a sliding attention window and inspect grouped KV heads. |
| 2023-12-09 | [Contrastive activation addition](https://arxiv.org/abs/2312.06681) | Nina Panickssery et al. | Can paired examples change a model’s writing style without retraining it? | Vary a benign style direction and check unintended changes. |
| 2023-12-11 | [Mixtral announcement](https://mistral.ai/news/mixtral-of-experts/) | Mistral AI | How could a larger model use only a fraction of its weights for one token? | Follow two of eight experts for a single token. |
| 2023-12-12 | [SGLang](https://arxiv.org/abs/2312.07104) | Lianmin Zheng et al. | Why recompute the same prefix across related language-model calls? | Trace repeated prefixes through a radix tree. |
| 2023-12-19 | [Gemini](https://arxiv.org/abs/2312.11805) | Gemini Team Google | How should we test whether a model combines evidence from different modalities? | Compare documented input modalities and evaluation tasks. |
| 2024-01-08 | [Mixtral paper](https://arxiv.org/abs/2401.04088) | Albert Q. Jiang et al. | Which parts of Mistral 7B changed, and what did routing cost alongside the reported gains? | Link the paper to the earlier announcement on one model record. |
| 2024-02-05 | [DeepSeekMath](https://arxiv.org/abs/2402.03300) | Zhihong Shao et al. | How could a math policy learn from groups of sampled solutions with less training overhead? | Compare relative rewards within a group of sampled answers. |
| 2024-03-04 | [Claude 3 announcement](https://www.anthropic.com/news/claude-3-family) | Anthropic | Which tasks need image understanding, and what evidence distinguishes the three variants? | Compare published vision capabilities and limits by variant. |
| 2024-05-06 | [SWE-agent](https://arxiv.org/abs/2405.15793) | John Yang et al. | How can the design of an editing or search tool affect a coding agent’s success? | Inspect how interface feedback changes the next action. |
| 2024-05-07 | [DeepSeek-V2](https://arxiv.org/abs/2405.04434) | DeepSeek-AI | Can a model cache a compressed representation instead of every key and value? | Contrast latent KV compression with grouping KV heads. |
| 2024-06-26 | [RouteLLM](https://arxiv.org/abs/2406.18665) | Isaac Ong et al. | Which requests justify the extra cost of a stronger model? | Tune a routing threshold against cost and quality baselines. |
| 2024-07-31 | [Llama 3 report](https://arxiv.org/abs/2407.21783) | Aaron Grattafiori et al. | Which changes to data, training and post-training can the report distinguish? | Inspect the reported training stages and evaluation setup. |
| 2024-11-25 | [MCP announcement](https://www.anthropic.com/news/model-context-protocol) | Anthropic | Why would applications and tool providers need a common way to connect? | Trace a tool schema, request and result across the client–server boundary. |
| 2024-12-27 | [DeepSeek-V3 report](https://arxiv.org/abs/2412.19437) | DeepSeek-AI | How could a sparse model spread tokens across experts without relying on a large balancing penalty? | Distinguish total and active parameters, then inspect load balancing. |
| 2025-01-22 | [DeepSeek-R1 report](https://arxiv.org/abs/2501.12948) | DeepSeek-AI | What can verifiable rewards teach on their own, and what still required other training stages? | Contrast R1-Zero rule-based rewards with the R1 training stages. |
| 2025-05-14 | [Qwen3 report](https://arxiv.org/abs/2505.09388) | An Yang et al. | When does extra reasoning justify the wait, and when should the model answer directly? | Compare the documented thinking and non-thinking modes. |
| 2025-05-16 | [Codex cloud agent preview](https://openai.com/index/introducing-codex/) | OpenAI | Why run coding tasks in separate environments and return evidence for review? | Follow an isolated coding task from issue to human review. |
| 2025-07-28 | [Kimi K2 report](https://arxiv.org/abs/2507.20534) | Kimi Team | How can we tell whether a large sparse model can actually finish tasks with tools? | Connect sparse computation to the reported agent evaluations. |
| 2025-11-26 | [Long-running agents article](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents) | Anthropic | What state must survive when a fresh session takes over unfinished work? | Restart a session using progress files and tests. |
| 2026-01-17 | [Terminal-Bench paper](https://arxiv.org/abs/2601.11868) | Mike A. Merrill et al. | Why test agents in full terminal environments with task-specific checks? | Trace a version 2.0 terminal task through its verifier. |
| 2026-07-02 | [Gemma 4 report](https://arxiv.org/abs/2607.02770) | Gemma Team | How do device and modality constraints change the input path across Gemma 4 variants? | Compare vision inputs across specified variants. |
| 2026-11-05 | [Continuous benchmarks](https://arxiv.org/abs/2611.08417) | E. Kelly Buchanan et al. | What happens to a benchmark when its verifier rejects a valid new solution? | Show how a verifier revision can change a score. |

## 9. Build in complete passes and prove it works

1. Record the current routes and test baseline. Implement a full path from the welcome through the 2017 root, the 2018 fork, a numerical edit, the return trip and the Scratchman response. Check this path on desktop and a real narrow viewport before expanding.
2. Complete every 2017 block and the modern comparison. Add the catalogue, searchable branches, evidence and subject-specific interactions. Complete the site-wide UI pass. Keep unfinished drafts out of public navigation and list any gaps explicitly.
3. Run `npm test` and `npm run build`. Run the production preview and verify the following. Add automated route, data, layout and numerical tests. Use browser-level checks for behaviors that unit tests cannot establish.

| Check | Passing result |
| --- | --- |
| First visit | Only one opening sequence. Immediate scroll works. Skip, replay, deep links and reduced motion land correctly. |
| Timeline | Down advances, up reverses, year selection jumps accurately, filters preserve context, related work links return correctly. No duplicate works, broken sources, unsupported ancestry or unsourced dates. |
| Coverage | Generate a report for every catalogue event, variant and component. Test that each has a specific question, answer, working path and evidence or a precise disclosure. Flag duplicated generic answers, broken locators, orphaned blocks, invented priorities and unsupported influence arrows. Review source support manually. |
| Company history | Compare LLaMA with Llama 2, switch between 7B and 70B, trace GQA to Ainslie and MQA to Shazeer, inspect the ablation, then return to the precise variant. Compare Mistral 7B with Mixtral and trace the selected expert back to the router. |
| Results | Verify metrics, signs, units and source conditions. Show a regression alongside a gain. Confirm that a missing result stays unknown, that an unlike comparison has no calculated delta and that an ablation is never labeled as a production measurement. |
| Drill-down | Every 2017 block opens a working trace. Tree → Transformer → Decoder → Head → Scalar → Back restores position, edits and focus. Refresh a nested URL and test old chapter links. |
| Numerical integrity | Assert dimensions, unequal-length cross-attention, zero future weights, row sums, causal invariance, LayerNorm and FFN against hand calculations, RoPE shift invariance, cache parity and the GQA byte examples. |
| Layout | Inspect widths 360, 390, 768, 1280 and 1440 px, landscape, 200% zoom, long author names and dense years. No clipped text, crossed labels, trapped focus or covered controls. |
| Accessibility | Keyboard-only access, visible focus, Enter/Space on buttons, sensible focus restoration, descriptive names, usable text view, 44 px touch targets and reduced motion. |
| Motion | Test rapid Back/Forward, a direction change mid-glide, opening the inspector, switching branches while typing, resizing and hiding/restoring the guide. No flashes, jumps, duplicate guides or stale lines. |
| Performance | Profile a long scroll and repeated zooms. Update visuals via motion values or animation frames, avoid per-frame React state and forced layout, lazy-load deep scenes, and pause offscreen effects. Aim for 60 fps on the test device. Report actual measurements and device details when available. |

Use [Transformer Explainer](https://poloclub.github.io/transformer-explainer/) for an example of linking live controls to calculations, [D3 zoom interpolation](https://d3js.org/d3-interpolate/zoom) for camera continuity, [web.dev's animation guidance](https://web.dev/articles/animations-guide) for performance and [W3C motion guidance](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html) for accessibility. Design original visuals in Scratchpad's style.

Report how many releases, variants and changed components have a complete explanation, how many have partial public evidence and which remain unfinished. Count a question without an answer as unfinished. Finish with the changed files, routes, working event and interaction counts, source coverage, verification results, desktop and mobile views, and any unverified details. Separate implemented features from proposed additions. Do not stop at a design plan or static mockup.
