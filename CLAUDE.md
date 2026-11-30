# 40hr Farmer / Orisha

Landing page, HubSpot funnel, and email automation for the 40hr Farmer coaching program.

## Read before you write copy, design, or pitch anything

Brand foundations live in the `40hr-brand` skill (`~/.claude/skills/40hr-brand/`, source in the `claude-skills` repo). Load it before producing copy, imagery choices, or funnel changes. The `brand/` submodule and https://brand.orisha.io/ are frozen; don't read or edit them.

## Non-negotiables (inline, because they are easy to forget)

- **The farmer is the hero.** Orisha is the guide. Copy is about the farmer's life, not our product.
- **NO DASHES** in copy output. Use commas, periods, colons, or rewrite.
- **No claims, no promises** on the course. Orisha product guarantees possible but ask Guillaume first.
- **Never** manipulative, flashy, guilt-tripping, preachy, or salesy.
- **Off-limits:** politics, religion, competitor bashing, fear-mongering.
- **Always surface copy drafts for Guillaume's approval** before shipping.

## Project state

See [`docs/project-state.md`](docs/project-state.md) for current phases, key IDs (HubSpot portal, form, workflow, email IDs), and file map.

## Plans + drafts go in `<project>/in-progress/`

Any new plan or draft for a project belongs in that project's own `in-progress/` directory, not in repo-root `docs/`. Examples:

- Welcome-sequence migration plan → `email/welcome-sequence/in-progress/`
- SPEAR copy drafts → `email/spear/in-progress/`
- Landing-page rework drafts → `landing/in-progress/`

When a plan or draft finishes, move the locked content to its canonical home (template file, locked-copy section of `outline.md`, etc.) and delete the in-progress version. `docs/` is reserved for stable repo-wide references (project state, UTM scheme, etc.) — not a graveyard for finished plans.

## Email infrastructure

- **Broadcasts / marketing sends:** **Postmark** (locked 2026-05-25 after eval test send to `guillaume@orisha.io`). Server token in `.secrets/postmark.env`. Default broadcast stream id `broadcast`. Footer unsubscribe token = `{{{ pm:unsubscribe }}}` ([`email/compliance-footer.html`](email/compliance-footer.html)).
- **Welcome sequence:** templates in [`email/welcome-sequence/`](email/welcome-sequence/). Currently sent via HubSpot workflow. Migration off HubSpot onto Postmark not yet scheduled.
- **CRM:** HubSpot only. **Landing page no longer posts to HubSpot** (changed 2026-09-22 when the program went free): the join card posts the email to an Airtable intake webhook and redirects to the Circle community. HubSpot still holds the contact base and runs the welcome sequence. Postmark → HubSpot unsubscribe sync runs hourly via [`.github/workflows/sync-unsubscribes.yml`](.github/workflows/sync-unsubscribes.yml) — scaffold; needs Postmark suppression-list wiring in `scripts/sync-esp-unsubscribes-to-hubspot.py` + `POSTMARK_SERVER_TOKEN` repo secret.
- **API keys:** `.secrets/*.env` files locally (`hubspot.env`); env vars in CI. Scripts follow this pattern.
- Loops, Sequenzy, and Resend were tried and dropped (Loops + Sequenzy 2026-05-15, Resend 2026-05-22). Postmark locked 2026-05-25. Don't reopen ESP-shopping.

## Funnel conversions to optimize

1. Program signup (form submit on landing page).
2. Email open (across the 5-email welcome sequence).
3. Sales call booked with Orisha (Helper or Chief Grower).

## Local dev server

Hot-reload preview for `landing/index.html`:

```bash
./scripts/dev-server.sh
```

Serves `landing/` on `http://localhost:8888` with `/assets` and `/drew-season` mounted from their sibling directories — same path layout as deployed GH Pages. File-watching auto-refresh. Stop with `pkill -f live-server`. Requires Node 22 (managed via `fnm`); the script switches automatically.

**Localhost caveat:** HubSpot Forms Submissions API silently strips field values when the Origin is `localhost`, so contacts created from local-dev submits land with only `email` populated. The form **works fine from the GitHub Pages URLs** (production and staging). Use the staging URL below for full end-to-end browser submit testing.

## Staging preview

Sister repo `yormi/40hr-farmer-staging` deploys to `https://yormi.github.io/40hr-farmer-staging/` via GitHub Pages.

Push the current branch to staging with:

```bash
./scripts/deploy-staging.sh
```

(Force-pushes current HEAD to the staging repo's `main`. Deploys in 30-90s.) Use this to preview any landing-page change in a real GitHub Pages environment before pushing to the production repo.

## Repo layout

- `landing/` — landing page source (deployed at https://the40hourfarmer.orisha.io/; `yormi.github.io/40hr-farmer/` redirects there)
  - `landing/index.html` — landing page
  - `landing/40hr_farmer_pitch_deck.html` — pitch deck
  - `landing/docs/` — landing rework process, outline + locked copy, sources. See `landing/docs/README.md`.
- `email/welcome-sequence/` — 5 welcome email templates + sequence planning docs (`docs/sequence-plan.md`)
- `email/spear/` — SPEAR broadcast project: plan, audience CSVs, samples, scripts (`scripts/`)
- `email/compliance-footer.html` — CASL footer for marketing sends (Postmark unsubscribe token wired)
- `outline/` — video outlines for the program (3-5 min). See `outline/CLAUDE.md`.
- `docs/utm-links.md` — UTM scheme + canonical tagged URLs for the waitlist
- `brand/` — frozen brand submodule (feeds brand.orisha.io). Ignore; use the `40hr-brand` skill.
- `assets/clients/ferme-decembre/` — farm photography
- `scripts/` — repo-wide utilities (dev server, doc map, staging deploy, ESP↔HubSpot unsubscribe sync scaffold)
