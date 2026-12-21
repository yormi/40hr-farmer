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
- Read `40hr-brand/reference/voice-and-values.md` before writing.
- Each correction from Guillaume → append to `~/Documents/Random_Projects/claude-skills/_system/inbox.md`: `- [skill: post-script] [scope: <task>] <lesson>. Evidence: "<his words>"`. Weekly curator turns them into proposals → `/review-skills`.

## Files
- `steps/<feature>.md`: rules for one app feature each; the app loads them by name, errors if missing
  - `all-steps.md` (shared), `first-drafts.md`, `check-flow.md`, `sharpen.md`, `on-screen-hook.md`, `tests.md`, `chat.md`
- `reference/bets.md`: bet pool
