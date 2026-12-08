---
name: review-convo-plan
description: Review the Instagram DM conversation plan (ManyChat + Claude funnel in social/InstaDm/chat-test) and recommend how to simplify and clarify it, especially where the farmer lacks context. Use when asked to check, audit, simplify or clarify the convo plan, its blocks, prompts or copy.
---

# Review the convo plan

## Success
- Ranked recommendations in chat, each tied to a block/beat + missing farmer context.
- Live plan unchanged until Guillaume picks.

## Load
- Dump the draft plan (`draft.json`; missing → `config.json`):
  ```bash
  ssh root@172.105.6.173 'cat /opt/ig-dm/data/draft.json 2>/dev/null || cat /opt/ig-dm/data/config.json' | python3 -c "
  import json,sys;c=json.load(sys.stdin);ids={b['id']:i+1 for i,b in enumerate(c['plan'])}
  print('INSTRUCTIONS:',c['instructions']);print('TONE:',c['tone'])
  for i,b in enumerate(c['plan'],1):
    print(f'\n=== {i} [{b[\"type\"]}] {b[\"title\"]} -> {[(ids.get(e[\"target\"]),e[\"condition\"]) for e in b[\"next\"]]}')
    print(b['prompt']); print('INFO:',b['info'],'QR:',b.get('quickReplies'),'LINKS:',b.get('linkButtons'),'TODO:',b.get('todo'))"
  ```
- Read `.claude/skills/40hr-brand/reference/voice-and-values.md`, `ideal-farmer.md`.
- Walk the graph from the start block (no incoming link) → write the farmer's path in order.

## Check, in the farmer's order
1. **Graph**
   - unreachable blocks
   - dead ends without a closing message or link
   - condition branches covering every answer
2. **Missing context** — read each message as a farmer seeing only the DMs
   - why we ask this
   - who "we", "Guillaume", "our services", "fees" are
   - term switches (high tunnel vs greenhouse)
   - numbers without what they mean to the farmer
3. **Names**
   - every name in a formula or `{{placeholder}}` = an info label exactly
   - one label per fact, recorded before it's used
4. **Math**
   - units, rounding, same costs and yields across branches
   - computed steps flagged as calculator candidates
5. **Copy**
   - no dashes, no promises, farmer is the hero
   - one idea per message
   - quotes closed
   - quick replies ≤20 chars
6. **Instructions/Tone**
   - rules that fight the graph (e.g. "first step with info not yet")
   - grammar
7. **Todo notes** → list them as open items.

## Output
- Farmer path, one line.
- Findings ranked by impact on the farmer → block number, problem, fix.
- Copy rewrites as drafts → Guillaume approves before any edit.

## Apply (after approval only)
- Back up: `ssh root@172.105.6.173 'cp /opt/ig-dm/data/draft.json /opt/ig-dm/data/draft.before-review.json'`
- Edit `draft.json` on the server with python, keyed by block id. Never `config.json` (live bot).
- Guillaume tests in the editor → Publish.
- Tell Guillaume to reload open editor tabs before editing.
- Replay changed blocks via `POST localhost:8791/chat` with `startId` → check outputs.

## Files
- lessons.md: read before starting
