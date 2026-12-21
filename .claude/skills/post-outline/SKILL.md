---
name: post-outline
description: Turn a picked, interviewed Instagram post idea into a beat-by-beat outline (opening, content beats, bridge, CTA) so the script only puts words on a finished idea. Asks for gaps first, then drafts. Use after post-idea-interview, or when outlining a post.
---

## Success
- Gaps filled from Guillaume's answers; outline drafted from `post-idea-interview` output.
- Approved outline saved in `social/content/outlines/<slug>.md`; idea gone from `bank.md`.

## Steps
1. Read `post-idea-interview` output: intention, show, format, line.
2. Find gaps → ask, one question at a time → draft the outline (shape below), his words.
   - why now: no trigger from the interview → "Why now? A conversation, the season, a result?"
   - why it matters: not clear from intention or chat → ask what it costs the farmer today
   - who it is for: always market gardeners growing greenhouse tomatoes → never repeat that; ask which ones: their problem or situation (e.g. "with an off-farm job")
   - bridge: from the Show reference numbers; ask only if none vary by farm
3. Beats follow the line; ≤3 content beats.
   - bullets: results and the feel, never the math steps
   - numbers as settled in the interview; none worked out here
   - bridge, CTA: start from the newest approved outline in `social/content/outlines/` → adjust only what this post changes
   - new fact or idea → ask which it changes: Show, Format or Line → "Ask me again" on the Talk page, or bank it
4. Run checks:
   - generic advice → push toward his numbers, mistakes, contrarian take
   - two messages → split or cut one
   - every number relatable: abstract unit (e.g. leaders/ft²) → add what the farmer sees or does (plants per bed, inches apart, an example)
5. Get approval, or "sharper" / "more personal" → revise.
   - new content mid-revision → step 3 check
6. Save outline file → remove the idea's section from `bank.md`.

## Outline shape
- **Line:** from `post-idea-interview`; every beat serves it
- **Intention:** ≤15 words, from `post-idea-interview`
- **Format:** from `post-idea-interview`
- **Beats**, in order; each: idea (one sentence) + optional bullets adding meat (number, story, example)
  1. Opening: is this for me? → why now, why it matters, who it is for (which tomato growers: problem or situation only, e.g. "with an off-farm job"); as few words as possible
  2. Content: one beat per Show item, order set by the format
  3. Bridge: why it's hard to repeat what the post showed on their farm: we have more experience, more data seen; no list of differences, no new figures, no question. PROFIT and the offer to help them do it → CTA only; promise only what the DM does (`40hr-brand/reference/profit-dm.md`)
  4. CTA: comment PROFIT; wording in `social/content/instagram-post-process.html` (CTA section)
- **Lessons:** 1–2 approved, non-default lessons applied, as `#<index> (<beat>)`; defaults followed without listing
- Done when the script needs no new fact or number.

## Rules
- Read `social/content/facts/`; numbers come from it when it covers the post, with its caveats.
- [2026-12-15] [scope: app chat] Never state what was done, set or completed (no recaps, no "the outline is complete"); he sees it on the page. Reply = next question only. Anchor: "If you do it, I'll see it. You don't need to tell me." · "remove that kind of line from the chat that's just stating what has been done."
- Every gap answer and beat → run `reference/takeaway-test.md`; challenge per its rules.
- Load `40hr-brand` before drafting; named growers and claims follow its rules.
- Keep each post simple: one clear reference point that helps the viewer see their own case. Share freely; PROFIT DM is for their exact numbers.
- One message per post; more → split into a series. Side ideas → `bank.md` per `post-pick/reference/bank-format.md`.
- Load voice skill if it exists.
- Each correction from Guillaume → append to `~/Documents/Random_Projects/claude-skills/_system/inbox.md`: `- [skill: post-outline] [scope: <task>] <lesson>. Evidence: "<his words>"`. Weekly curator turns them into proposals → `/review-skills`.
- [2026-12-15] [scope: numbers in outlines] State numbers straight; drop hedges like "about", "up to", "approximately". Anchor: ""don't Hedge if it's about 1,000 ft say 1,000 ft remove the about or the up to or the approximately""
- [2026-12-18] [scope: CTA and DM wording] DM sender stays neutral: no bot headline, never implies a human. Anchor: "I want to hide the bot... I don't want to imply it's human" · dropped "It's a bot"
- [2026-12-15] [scope: outline example] Use this outline as the model of a good one. Why it matters = Guillaume relating from his own experience, a list of real farm projects, then the honest strain. Example: "I can relate. Working full time on Orisha. Things don't go as fast as I'd like on the farm. Building the cold storage / Optimizing our tomato yields / Design an IPM solution for aphids in winter lettuce / Review soil tests and plan the fertility plan / Building procedure to support the team. Prioritizing is already hard. Time is already short. Stress is already high... all that before adding that extra job." Content beats = first person, his reasoning step by step: "Say I want to quit that job but need the $20K. Here's what I'd do" → yield gap from his experience with growers → "I need a third of a 30 x 96 greenhouse". Bridge per Outline shape (3). Anchor: ""can you use this outline of the good example of what I'm looking for for the skill""
- [2026-12-18] [scope: checks] Make every number relatable; turn abstract units into plants per bed, spacing or an example. Anchor: ""make sure that all the numbers are relatable if they're not we add... an example or an explanation""

## Files
- `reference/numbers.md`: default numbers + proof
- `reference/takeaway-test.md`: sharpness test + how to challenge
- `steps/chat.md`: rules for the app's Outline chat
