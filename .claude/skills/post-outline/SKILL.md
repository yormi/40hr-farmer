---
name: post-outline
description: Turn one idea from the PROFIT post idea bank into an Instagram post outline. Pulls new ideas from the Idea capture artifact into bank.md, recommends 3, outlines the one Guillaume picks. Use when picking the next Instagram post idea or outlining a post.
---

## Success
- Online idea bank (Idea capture artifact) empty; its ideas sit in `social/content/ideation/bank.md`.
- Guillaume picked 1 of 3 recommended ideas.
- Approved outline saved in `social/content/outlines/<slug>.md`; idea gone from `bank.md`.

## Steps
1. `db_list` artifact `fa2d3a85-34f2-4c5a-a3a1-5c7e1f6b5aa5`, collection `ideas` (fields: text, added, title?, spark?).
2. Append each idea to `bank.md` per `reference/bank-format.md` (no title → write one) → `db_write` delete it.
3. Recommend 3 ideas from `bank.md`, ranked:
   - fits approved lessons (`social/content/analysis/lessons.json`, defaults first, skip `retired` and `deleted`; read each lesson's `context` with its text)
   - rests on his numbers, mistakes or contrarian take
   - says one thing
4. Run `post-idea-interview` on the pick → intention, show, format.
5. Draft the outline (shape below) from its output, keeping his words.
6. Run checks:
   - generic advice → push toward his numbers, mistakes, contrarian take
   - two messages → split or cut one
7. Get approval, or "sharper" / "more personal" → revise.
8. Save outline file → remove the idea's section from `bank.md`.

## Outline shape
- **Intention:** ≤15 words, from `post-idea-interview`
- **Show:** what makes farmers see it, from `post-idea-interview`
- **Format:** from `post-idea-interview`
- **Value:** what the viewer gets, one line
- **Key points:** 3–5 bullets
- **Lessons:** 1–2 approved, non-default lessons applied, as `#<index> (<part>)`; defaults followed without listing
- **CTA:** comment PROFIT; wording in `social/content/instagram-post-process.html` (CTA section)

## Rules
- Load `40hr-brand` before drafting; named growers and claims follow its rules.
- Keep each post simple: one clear reference point that helps the viewer see their own case. Share freely; PROFIT DM is for their exact numbers.
- One message per post; more → split into a series. Side ideas → `bank.md`.
- Load voice skill if it exists.
- Each correction from Guillaume → append to `~/Documents/Random_Projects/claude-skills/_system/inbox.md`: `- [skill: post-outline] [scope: <task>] <lesson>. Evidence: "<his words>"`. Weekly curator turns them into proposals → `/review-skills`.
- [2026-12-14] [scope: voice talk] Keep it simple and casual when telling stories about farmers’ lives, no complicated details.
- [2026-12-14] [scope: voice talk] Start fresh when asked, clear all previous notes, and begin the post outline conversation from scratch.

## Files
- `reference/numbers.md`: default numbers + proof
- `reference/bank-format.md`: idea format in `bank.md`
