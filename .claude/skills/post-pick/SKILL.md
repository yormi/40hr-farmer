---
name: post-pick
description: Pick the next Instagram post idea: pull new ideas from Idea capture into bank.md, recommend 3, Guillaume picks one. Use when starting a new post or picking the next idea from the PROFIT idea bank.
---

## Success
- Online idea bank (http://localhost:8790/capture) empty; its ideas sit in `social/content/ideation/bank.md`.
- Guillaume picked 1 of 3 recommended ideas.

## Steps
1. `curl -X POST localhost:8790/api/outline/import -H 'Content-Type: application/json' -d '{}'` → moves every idea into `bank.md`.
2. Imported title cut mid-sentence → write one per `reference/bank-format.md`.
3. Recommend 3 ideas from `bank.md`, ranked:
   - fits approved lessons (`social/content/analysis/lessons.json`, defaults first, skip `retired` and `deleted`; read each lesson's `context` with its text)
   - rests on his numbers, mistakes or contrarian take
   - says one thing
   - each: possible line, one sentence
4. He picks → `post-idea-interview`.

## Rules
- Rank with `social/content/facts/`: idea backed by a fact file ranks higher.
- Side ideas → `bank.md` per `reference/bank-format.md`.
- Each correction from Guillaume → append to `~/Documents/Random_Projects/claude-skills/_system/inbox.md`: `- [skill: post-pick] [scope: <task>] <lesson>. Evidence: "<his words>"`.

## Files
- `reference/bank-format.md`: idea format in `bank.md`
