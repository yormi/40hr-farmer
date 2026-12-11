# 40hr Farmer / Orisha

Everything for the 40hr Farmer program: landing site, emails, course, playbook, science, social, partnerships, strategy.

## Read before you write copy, design, or pitch anything

Brand foundations live in the `40hr-brand` skill (`.claude/skills/40hr-brand/`). Load it before producing copy, imagery choices, or funnel changes. The `brand/` submodule and https://brand.orisha.io/ are frozen; don't read or edit them.

## Non-negotiables (inline, because they are easy to forget)

- **The farmer is the hero.** Orisha is the guide. Copy is about the farmer's life, not our product.
- **NO DASHES** in copy output. Use commas, periods, colons, or rewrite.
- **No claims, no promises** on the course. Orisha product guarantees possible but ask Guillaume first.
- **Never** manipulative, flashy, guilt-tripping, preachy, or salesy.
- **Off-limits:** politics, religion, competitor bashing, fear-mongering.
- **Always surface copy drafts for Guillaume's approval** before shipping.


## Landing site

- **Local preview:** `./course/landing/scripts/dev-server.sh` → `http://localhost:8888` (hot reload, `/assets` mounted). Long sessions: `./course/landing/scripts/dev-server-daemon.sh`. Stop: `pkill -f live-server`.
- **Staging:** `./course/landing/scripts/deploy-staging.sh` → force-pushes HEAD to `yormi/40hr-farmer-staging` → https://yormi.github.io/40hr-farmer-staging/ (30-90s).
- **Production:** push to `main` → `.github/workflows/deploy.yml` runs `course/landing/scripts/build-site.sh` (copies `course/landing/` minus `docs/`, plus linked `/assets/`) → https://the40hourfarmer.orisha.io/.
