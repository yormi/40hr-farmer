---
name: faq-brief
description: Find questions farmers ask Antoine (antoine@orisha.io) more than once, from Boréal email threads, grouped by meaning. Use when the Questions page refreshes or when asked which questions keep coming back.
---

## Success
- Every question asked 2+ times shows once, with its count.
- Each mention links to its email and exact sentence.

## Data
- Boréal `GET /api/antoine-console?days=7` → threads; `GET /api/interactions/<id>/email-body` → text, farmer's message quoted under Antoine's reply.

## Questions
- Farmer's questions only; never Antoine's.
- A question = asks for info, advice or a decision. Skip greetings, thanks, scheduling ("can we meet Tuesday?").
- Quote the farmer's exact sentence.
- Same meaning → same group, even with different words or crops.
- Group name: one plain question, ≤ 12 words, the farmer's words where possible.
- Too specific to repeat (their own invoice, their own order status) → skip.

## Rules
- Each correction from Guillaume (rename, drop) → append to `~/Documents/Random_Projects/claude-skills/_system/inbox.md`: `- [skill: faq-brief] [scope: <task>] <lesson>. Evidence: "<his words>"`.
