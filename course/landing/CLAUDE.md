# Landing site

- **Local preview:** `./scripts/dev-server.sh` → `http://localhost:8888` (hot reload, `/assets` mounted). Long sessions: `./scripts/dev-server-daemon.sh`. Stop: `pkill -f live-server`.
- **Staging:** `./scripts/deploy-staging.sh` → force-pushes HEAD to `yormi/40hr-farmer-staging` → https://yormi.github.io/40hr-farmer-staging/ (30-90s).
- **Production:** push to `main` → `.github/workflows/deploy.yml` runs `scripts/build-site.sh` (copies this folder minus `docs/`, `scripts/`, `CLAUDE.md`, plus linked `/assets/`) → https://the40hourfarmer.orisha.io/.

Scripts run from any directory; paths above are relative to this folder.
