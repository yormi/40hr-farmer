---
name: post-analysis
description: Weekly performance analysis of 40hr Farmer Instagram reels: views per PROFIT comment, 3-second hold rate, 1-3 lessons Guillaume approves. Use when running the weekly analysis or proposing lessons from post results.
---

## Success
- Every reel of the week has views, PROFIT comments, views per PROFIT, hold rate.
- 1–3 lessons Guillaume approves, edits or rejects.
- Lesson approved in 2 separate weeks → default.

## Data
- Views, PROFIT comments: Boréal `GET /api/instagram/meta-publications` (`views`, `profit`), account `orisha_auto`.
- Hold rate: Windsor `instagram`, `1 − media_reel_skip_rate`, account `orisha_auto`, reels only.
- Match on permalink.

## Lessons
- Each lesson: one action for the next post, under 20 words.
- Rest on a comparison across reels (hook, screen hook, format, CTA wording), never one number alone.
- Hold rate judges the hook and first frame; views per PROFIT judges value + CTA.
- Fewer than 2 reels to compare → no lesson.
- Restates an approved lesson → say which (`same_as`).

## Rules
- Load `40hr-brand` for any wording about growers.
- Approved lessons: `social/content/analysis/lessons.json`; `post-outline` ranks ideas by them.
- Each correction from Guillaume → append to `~/Documents/Random_Projects/claude-skills/_system/inbox.md`: `- [skill: post-analysis] [scope: <task>] <lesson>. Evidence: "<his words>"`.
