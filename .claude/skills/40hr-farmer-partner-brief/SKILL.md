---
name: 40hr-farmer-partner-brief
description: Use when building or updating an executive brief Page for a grower partner in the 40hr Farmer project.
---
## Success
- One Page per partner, kernel order (goal → crux → policy → actions), visible text ≤ 250 words.
- Every fact sourced; nothing invented; no source names outside the banner.


# 40hr Farmer partner brief

Build or update one canvas Page for one grower partner in the 40hr Farmer project. Same Page shape and style as the grower-partner-brief skill. Load the canvas skill before creating or editing the Page.

## Who counts as a partner
A grower in, or being considered for, the 40hr Farmer / Orisha greenhouse-tomato partnership (fit call, signed or draft agreement, first partnership meeting, or season consulting). Resolve person + farm from live records (calendar, email, CRM); never guess. A photo folder or marketing quote alone does not make someone a current partner.

Do not brief as partners unless explicitly asked: Orisha team, Guillaume's own farm (Ferme Décembre), photo-only marketing farms (e.g. Jardin Inverness, La Gauloise), program subscribers or Instagram commenters not in the partnership, testimonial-only Orisha users.

## Research (read-only)
Never contact the partner, send messages, or write to the project repo, CRM or Drive. Never open `.secrets/`. Never invent numbers, dates, identity, agreement status or news. Missing = not found, never zero. Keep provenance privately. Don't confuse greenhouse automation software with farm greenhouses. Don't treat Orisha's own acquisition plan (`strategy/strategy.md`) as the partner's farm strategy.

### Local project (Guillaume's computer)
Path: `/home/guillaume/Documents/Random_Projects/40hr-farmer/`. Read with Shell/Read on the machine that has it (needs Guillaume's approval). If unavailable, treat local files as a missing source; banner only if that leaves a material gap.

Always read for program context and vocabulary:
- `docs/farmer-strategy.md`: goal is a profitable market garden in 40 hours/week; the lever is greenhouse indeterminate tomato yield, turned into fewer beds, hired help or household income, not more work.
- `context.md`: canonical terms (plant vigor, vegetative vs generative steering, leader, leaders per square foot, AA-battery stem).
- `playbook/method.md`, `playbook/README.md`: diagnosis and which protocols apply.
- `partnership/fit-call.md`, `partnership/Agreement.md` (and `partnership/in-progress/agreement-plain.md` if needed): what the partnership asks and offers. Use as a fact checklist, not as this partner's agreed numbers.

Then only files matching this partner:
- `.claude/skills/40hr-brand/internal/story-and-origin.md` if they appear (archival 2024/2025 consulting facts).
- `.claude/skills/40hr-brand/internal/` partner notes, e.g. `gordon-raw-notes.md` (Ten Mothers Farm), `drew-raw-notes.md` and `drew-video-transcript.md` (Ghost House Farm).
- `course/landing/docs/sources/` quote files only if they are this partner; background facts only.
- `assets/clients/<slug>/` is photography; use only to confirm a name.

Most current partners have no local folder; rely on connected sources. Skip unless the person is clearly named: `Market Study/Business Side Interest.md`, `instagram-scrape/` (audience comments, not the partner's Instagram).

### Connected sources
- Latest email threads.
- Partner-named spreadsheet in the Drive "Fit Call" directory (tabs/cells), plus fit-call and first partnership-meeting notes or transcripts.
- CRM contact, company, notes, tasks, activity (read-only; not as a brief section).
- Calendar only to confirm identity and that a meeting exists.
- Official Instagram and Facebook (Facebook may be dormant; captions may need sign-in).

Look for and state once when found: greenhouse count, tomato bed count and size, heater / trellis / irrigation readiness, hours per week and who does the work, weeks of tomato sales, harvest in $/week or lb/week, market and price, fruit set and disease history, this season's yield goal, variety or grafting plans, heat and pollination constraints.

## Playbook to coherent actions
Name the crux in the method's rank; don't chase a lower problem while a higher one is live:
1. Low fruit load. 2. Vigor. 3. Disease. 4. Uniformity.
Off-season bottlenecks (heat, trellis, irrigation, soil, variety, grafting) are improvement projects, not weekly-loop fixes.

Open only the matching `playbook/` topic folder. Turn agreed or clearly warranted steps into a few coherent actions addressing the crux, named in plain words (never file paths). Mark agreed vs proposed; experimental blocks stay proposed unless confirmed.

Plain names by topic:
- Scouting: weekly stem-thickness check (AA battery), blossom-height read, leaf-quality check, midday leaf-cupping, slurry EC test.
- Climate: 24-hour average-temperature steering, HAF humidity and air dryness, heat as last resort.
- Irrigation: baseline irrigation plan, heatwave water bump.
- Propagation: seedling and transplant calendar, substrate, planting density (leaders per square foot).
- Pruning: weekly leaf and sucker prune, flag leaves, topping date for unheated houses, post-topping drawdown.
- Fruit load: wire-tap pollination (before lunch), fruit thinning, pollen and heat, trellis-wire strength.
- Fertility: feed cadence, fall soil balance.
- Disease: weekly disease scout, identify disease or late blight, spray protocol, disease control.

## Page structure (Rumelt strategy kernel)
If a Page for this partner exists, edit it in place; otherwise create one. Use project vocabulary and units (leaders, leaders/ft², lb, °F, hours/week, beds, $/week). The partner's stated goal wins over the program default; use the 40-hour / fewer-beds thesis in the policy only when it matches what they want.
0. Opening paragraph: who the partner and farm are and what they do. No relationship status or meeting logistics.
1. Warning banner (only if a source was genuinely unavailable): real warning-styled banner, one concise line naming the missing coverage, subtle small down chevron, whole row toggles; expanded text names affected source(s) and the accurate issue. Not a collapsible section.
2. Goal.
3. Crux.
4. Guiding policy.
5. Coherent actions: owner + action + date/status; no justification; agreed vs proposed.
6. What the partner asked for recently: dated explicit requests, or say none.
7. Background (collapsed, at end): sales potential and season, tomato economics (prior-year sales labelled by year, greenhouses and goal, beds, hours), relationship and timeline. No account/deals section and no CRM status/risks section.

## Style rules
- Visible content under 2 minutes (~200-250 words max); details collapsed.
- About the partner, never the research process. No source names, citations, links or Sources sections except inside the banner.
- Specific and canonical: exact figures, dates with year, units; each fact once.
- Uncertainty only in business terms. Separate agreed strategy from projections; agreement yield targets are targets, not promises.
- English unless asked otherwise. Minimize contact details.
