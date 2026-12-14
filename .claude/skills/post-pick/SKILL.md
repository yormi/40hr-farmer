---
name: post-pick
description: Pick the next Instagram post idea: pull new ideas from the Idea capture artifact into bank.md, recommend 3, Guillaume picks one. Use when starting a new post or picking the next idea from the PROFIT idea bank.
---

## Success
- Online idea bank (Idea capture artifact) empty; its ideas sit in `social/content/ideation/bank.md`.
- Guillaume picked 1 of 3 recommended ideas.

## Steps
1. `db_list` artifact `fa2d3a85-34f2-4c5a-a3a1-5c7e1f6b5aa5`, collection `ideas` (fields: text, added, title?, spark?).
2. Append each idea to `bank.md` per `reference/bank-format.md` (no title → write one) → `db_write` delete it.
3. Recommend 3 ideas from `bank.md`, ranked:
   - fits approved lessons (`social/content/analysis/lessons.json`, defaults first, skip `retired` and `deleted`; read each lesson's `context` with its text)
   - rests on his numbers, mistakes or contrarian take
   - says one thing
4. He picks → `post-idea-interview`.

## Rules
- Side ideas → `bank.md` per `reference/bank-format.md`.
- Each correction from Guillaume → append to `~/Documents/Random_Projects/claude-skills/_system/inbox.md`: `- [skill: post-pick] [scope: <task>] <lesson>. Evidence: "<his words>"`.

## Files
- `reference/bank-format.md`: idea format in `bank.md`
