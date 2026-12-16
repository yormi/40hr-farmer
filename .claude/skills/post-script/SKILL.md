---
name: post-script
description: Write teleprompter text for an Instagram post from an approved outline, section by section, and save it to the Drive "Scripts" folder. Use when scripting a post outline from social/content/outlines/.
---

## Success
- Teleprompter text in Guillaume's voice where every line is useful or interesting to a grower, ending on the PROFIT CTA.
- Polished and approved by Guillaume as a whole.
- Saved as a Google Doc in Drive folder "Scripts".
- Outline file moved to `social/content/outlines/scripted/`.

## Steps
1. List outlines in `social/content/outlines/` → ask which one, if several.
2. Write 3 full scripts, each a different angle → `social/content/scripts/drafts/<slug>.json` (`options`).
3. Run in the Scripting app (localhost:8790/script), 5 steps:
   1. Pick a first draft → other good drafts: keep for later (each = own post, same topic)
   2. Edit: point at a paragraph → chat, or double-click to edit
   3. Check flow: diffs for flow, missing context, useful or interesting lines; split into posts if too complicated
   4. Sharpen: Hemingway-style diffs
   5. On-screen hook: 3 options, 3 to 6 words → pick or write own
   - every diff: accept, edit or reject
4. Guillaume approves the full script.
5. Create Google Doc in Drive "Scripts", titled with the outline slug; on-screen hook on top.
6. Move outline file to `outlines/scripted/`.

## Rules
- Load `40hr-brand` before writing.
- Load voice skill if it exists.
- Plain text only: no headers, no stage directions; teleprompter reads it straight.
- Each correction from Guillaume → append to `~/Documents/Random_Projects/claude-skills/_system/inbox.md`: `- [skill: post-script] [scope: <task>] <lesson>. Evidence: "<his words>"`. Weekly curator turns them into proposals → `/review-skills`.
- [2026-12-15] [scope: check flow] Check that pronouns stay coherent through the whole post: who "I" and "you" are is clear, and any switch is deliberate. Anchor: ""can you save in the scale to check that the pronouns are coherent through the post""

## Files
- `reference/steps.md`: writing rules for each app step (single source; the app holds none)
