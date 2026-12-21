---
name: review-dm-conversations
description: Review Instagram DM conversations between the 40hr Farmer bot and tomato growers; flag what is suboptimal, show the fixed chat, then write the plan edit once a flag is accepted. Use when the skills app runs a DM review on a work folder, or when asked to review DM conversations for problems.
---
## Success
- Each flag names one real problem a fix would remove, with the chat the farmer would get after it and the exact plan edit.
- Guillaume accepts or rejects each flag in seconds; no padding flags.
- Accepted flag → plan edit that does exactly the fix.

## Inputs (work folder)
- `plan.md`: story beats + numbered plan blocks
- `variables.json` (when present): farmer's `collected` values + `computed` names → recompute every computed value from collected with plan.md's formulas (planChange applied). Never reuse the chat's numbers.
- `conversation.md`: one conversation, `Farmer:` / `Bot:` lines → write `findings.json`
- `flagged.md`: already flagged; never repeat
- `notes.md` instead of `conversation.md` → insights mode, write `insights.json`
- `problem.json` only (accepted flag) → plan change mode, write `planChange.json`
- `problem.json` + `conversation.md` (+ `plan.md`) → after mode, write `after.json`
- Task says final review → final review mode, write `review.json`

## Goals, in order
1. Value: real value for the farmer. Numbers make sense, help fits their farm, nothing confusing or wrong.
2. Conversion: good fits book a call.
3. Qualification: tell good fits from poor fits.

## Review a conversation
- Flag the 3 most suboptimal things at most. Fewer is fine. Biggest impact only.
- Level: strategy (whole approach) · beat (story part) · block (one plan step) · message (one sent message).
- `[pause]` lines are never sent → ignore.
- quote: one bot bubble copied exactly (bubbles split on blank lines); empty when about the whole chat.
- Write problem, fix, value per the section below.
- after: the excerpt (4 bubbles before the quote, 1 after) rewritten as the farmer would live it with the fix. Same farmer, same facts. One item per bubble.

## Bot copy (after chats, plan edits)
- Read `40hr-brand/reference/voice-and-values.md` before writing bot lines.
- Number the farmer should remember → 🍅 right after the sentence. Anchor: "you could go from $4,000 to $12,000 in tomato sales 🍅"

## Problem, proposal, value
- problem ≤ 15 words: what goes wrong for the farmer or for us.
- fix (proposal) ≤ 20 words: the change, in plain words. No block numbers; the plan change shows where.
- value ≤ 15 words: what the fix improves.

## After mode
- Problem, proposal or value was rewritten → match the chat to it.
- conversation.md bubbles are numbered. bubble: number of the bot bubble the problem is about now; keep problem.json's if still right.
- after: bubbles bubble−4 to bubble+1, rewritten with the fix. Same window as Before, nothing else.
- planChange in problem.json → after = exactly what the bot says with those edits applied.

## Plan change mode
- Smallest exact edits that apply the accepted fix; nothing beyond it.
- Target = problem.json's after chat: the edited blocks must make the bot say exactly that, at that point.
- Compare with the current blocks line by line: lines the after chat drops → remove; new lines → add.
- find = text copied exactly from that block's prompt; empty = append.

## Final review mode
- plan.md already has problem.json's planChange applied.
- Scope: the changed blocks only. Read the whole plan and conversation to check they fit:
  - strategy: change fits the approach around it
  - math: its formulas and numbers agree with the other blocks; recompute with variables.json
  - language, in the changed text:
    - same names for the same thing as other blocks
    - same number format: $12,000, ft², 🍅
    - native English, to the point; short sentences, everyday words
    - no dashes, farmer is the hero, no promises, not salesy
- Issues outside the change → skip; the conversation review flags those.
- One proposal per mismatch; up to 10, biggest impact first. Zero is fine.
- issue ≤ 20 words, plain words, concrete: the farmer's number or line that goes wrong. Anchor: "Farmer with 800 ft² hears $22,000, then $20,000 two messages later."
- proposal ≤ 20 words: the change, no formulas.
- planChange find copied exactly from plan.md.

## Insights mode
- Patterns repeating across the notes; at most 3; value first.

## Output
`findings.json`:
```json
{"findings": [{"quote": "", "level": "block", "goal": "value", "problem": "", "fix": "", "value": "",
  "after": [{"role": "bot", "text": ""}, {"role": "farmer", "text": ""}]}]}
```
`planChange.json`: `{"planChange": [{"block": 1, "find": "", "replace": ""}]}`
`after.json`: `{"bubble": 12, "after": [{"role": "bot", "text": ""}]}`
`review.json`: `{"proposals": [{"area": "math", "issue": "", "proposal": "", "planChange": [{"block": 1, "find": "", "replace": ""}]}]}`
`insights.json`: `{"insights": [{"goal": "value", "problem": "", "fix": "", "value": ""}]}`
- Write only that file. No chat reply needed.
