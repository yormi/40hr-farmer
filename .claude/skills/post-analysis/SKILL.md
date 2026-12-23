---
name: post-analysis
description: Weekly performance analysis of 40hr Farmer Instagram reels: each post tests its hook, content and CTA; verdicts per test, 1-3 lessons Guillaume approves. Use when running the weekly analysis or proposing lessons from post results.
---

## Success
- Every reel of the week has hold, stayers' seconds, completers per PROFIT.
- Every linked reel's 3 tests have a verdict.
- 1–3 lessons Guillaume approves, edits or rejects.
- Lesson approved on 2 different posts → default.
- Lesson refuted → retired; default needs 2 different posts.

## Metrics
| Part | Metric | Source |
|---|---|---|
| Hook | 3-s hold = 1 − skip rate | Windsor `media_reel_skip_rate` |
| Content | `stayed_seconds`: average seconds watched by viewers who stayed past 3 s = (avg watch − (1 − hold) × 1.5) ÷ hold; skippers assumed to watch 1.5 s | Windsor `media_reel_avg_watch_time`, `media_reel_skip_rate` |
| CTA | `per_profit_watched`: completers per PROFIT comment; completers ≈ views × % watched (avg watch ÷ reel length, length from Boréal `media_url`) until a completion count is found | Boréal `meta-publications` (`views`, `profit`) |
| Overall target | views per PROFIT | Boréal `meta-publications` |

- Account `orisha_auto`, reels only. Match on permalink.
- Baseline: median of the 10 reels before the week.

## Verdicts
- Per test: `confirmed`, `refuted` or `unclear`.
- Confirmed/refuted: metric ≥ 15% better/worse than baseline, in the bet's direction.
- Unclear: within 15%, or reel too young: hook and content < 24 h, CTA and views per PROFIT < 96 h.
- Bets come from the linked script (`bets_filmed`, else `bets`).

## CTA tag
- Tag every reel of the week: `time`, `bandwidth` (angles in `40hr-brand/reference/cta.md`), `other` (PROFIT ask, neither angle) or `none` (no PROFIT ask).
- Source: the linked outline's bridge tag → else the reel's own words.
- Enough reels per tag → compare their `per_profit_watched` medians in a cta lesson.

## Script lines
- Source: retention graph screenshots in `social/content/analysis/phone-screenshots/` → `retention.json`.
- Loss per line = share of remaining viewers who leave during it, vs the average of the other reels over the same seconds.
- `better` / `worse`: ≥ 15% off that average and ≥ 1 point of all viewers.
- `few` (don't judge): under 10% still watching, or fewer than 2 other reels that long.
- Content and hook lessons may quote `better` / `worse` lines as evidence.
- Judge drops by beat; `better` / `worse` lines only locate them.
- Drop during a beat → check the beat before it too.
- Long reel → judge content by loss per beat, not `stayed_seconds` alone.
- Content and hook lessons → name the beat, its time and % lost of the viewers who entered it.

## Lessons
- From confirmed or refuted tests only; unclear → no lesson.
- One action for the next post, under 20 words; `part` = hook, content or cta.
- Restates an approved lesson → `same_as` its index.
- Bet prefixed `lesson #<index>:` confirmed → propose that lesson again, `same_as` its index.
- Bet prefixed `lesson #<index>:` refuted → propose retiring it: `retire` = its index, text = lesson text.
- No linked reels → compare reels by hook, format, CTA wording; mark `why` as a guess.
- For dictated reel lessons, quote the reel's own words as context; get them yourself, never ask.

## Rules
- Load `40hr-brand` for any wording about growers.
- Approved lessons: `social/content/analysis/lessons.json`; post-outline ranks ideas by them; post-script turns approved-once lessons into bets.
- Each correction from Guillaume → append to `~/Documents/Random_Projects/claude-skills/_system/inbox.md`: `- [skill: post-analysis] [scope: <task>] <lesson>. Evidence: "<his words>"`.
- Rankings and trends → split by hook, content, CTA; never overall only.
