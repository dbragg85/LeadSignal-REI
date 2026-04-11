# Leadsignal REI

Lead-signal workbench for **wholesale real estate** (off-market / investment houses): capture, score, and route opportunities.

This folder is the home for the Leadsignal_REI codebase. Add your app framework, data pipelines, and deployment config here as the product grows.

## Local setup

1. Choose your stack (e.g. Next.js, Python, or a small monorepo) and add the usual config files at the repo root.
2. Document required environment variables in a `.env.example` when you introduce secrets or third-party APIs.

## Repository

Git lives **only in this folder** (`Leadsignal_REI` on disk); it is not part of the `lwg-tenant` repo.

**GitHub remote:** [github.com/dbragg85/LeadSignal-REI](https://github.com/dbragg85/LeadSignal-REI) — clone URL: `https://github.com/dbragg85/LeadSignal-REI.git`

`origin` should point at that URL. First push (if you have not pushed yet):

```bash
cd /Users/owner/LWG/Leadsignal_REI
git remote add origin https://github.com/dbragg85/LeadSignal-REI.git   # skip if origin already set
git push -u origin main
```

Use SSH instead if you prefer: `git@github.com:dbragg85/LeadSignal-REI.git`.

**PAT script:** create a [personal access token](https://github.com/settings/tokens) for **dbragg85** (classic: `repo` scope; or fine-grained: contents + metadata). Then:

```bash
cd /Users/owner/LWG/Leadsignal_REI
export GITHUB_TOKEN=ghp_your_token_here
./scripts/publish-to-github.sh
```

The script ensures the remote exists, sets `origin` (without storing the token in `.git/config`), and pushes `main`. Agents on a machine without GitHub auth still need you to run this locally or use **`gh auth login`**.

**GitHub CLI:** [`gh`](https://cli.github.com/) — `gh auth login` as **dbragg85**, then `git push -u origin main` from this directory.
