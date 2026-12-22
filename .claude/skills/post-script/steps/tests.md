# Tests

## Rules
Every post tests 3 parts, one bet each:
- Hook (on-screen hook + first spoken line) → 3-second hold.
- Content → average seconds watched by viewers who stay past 3 s.
- CTA → completers per PROFIT comment.

Bets:
- One line: what we try + what we expect, e.g. "Question hook beats statement: hold above median."
- Change one thing per part; rest follows defaults.
- Each hook option and each script option tests a different bet.
- Bet pool: `post-script/reference/bets.md`.
- Prefer lessons approved once (`lessons.json`, `default: false`, not `retired` or `deleted`) as bets; defaults are rules, not bets.
- Read each lesson's `context` with its text.
- Outline lists lessons → each becomes its part's bet, prefixed `lesson #<index>:`.
- No default re-tested in the last 4 scripts (`social/content/scripts/`) → one bet re-tests the default with fewest posts, prefixed `lesson #<index>:`.
- At filming: restate each bet to match the final text; keep the bet if still true.
