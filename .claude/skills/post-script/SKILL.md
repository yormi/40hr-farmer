---
name: post-script
description: Write teleprompter text for an Instagram post from an approved outline, section by section, and save it to the Drive "Scripts" folder. Use when scripting a post outline from social/content/outlines/.
---

## Success
- 60–120 words of teleprompter text, in Guillaume's voice, ending on the PROFIT CTA.
- Polished and approved by Guillaume as a whole.
- Saved as a Google Doc in Drive folder "Scripts".
- Outline file moved to `social/content/outlines/scripted/`.

## Steps
1. List outlines in `social/content/outlines/` → ask which one, if several.
2. Write 3 full scripts, each a different angle, each 60–120 words → `social/content/scripts/drafts/<slug>.json` (`options`).
3. Guillaume picks one in the Scripting app (localhost:8790/script) → refine paragraph by paragraph via chat or typed edits.
4. Check 60–120 words, spoken rhythm.
5. Polish: Guillaume edits the full script → revise until he approves.
6. Create Google Doc in Drive "Scripts", titled with the outline slug.
7. Move outline file to `outlines/scripted/`.

## Rules
- Load `40hr-brand` before writing.
- Load voice skill if it exists.
- Plain text only: no headers, no stage directions; teleprompter reads it straight.
- Each correction from Guillaume → append to `~/Documents/Random_Projects/claude-skills/_system/inbox.md`: `- [skill: post-script] [scope: <task>] <lesson>. Evidence: "<his words>"`. Weekly curator turns them into proposals → `/review-skills`.
