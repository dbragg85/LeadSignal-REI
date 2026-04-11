# Leadsignal REI

Lead-signal workbench for **wholesale real estate** (off-market / investment houses): capture, score, and route opportunities.

This folder is the home for the Leadsignal_REI codebase. Add your app framework, data pipelines, and deployment config here as the product grows.

## Local setup

1. Choose your stack (e.g. Next.js, Python, or a small monorepo) and add the usual config files at the repo root.
2. Document required environment variables in a `.env.example` when you introduce secrets or third-party APIs.

## Repository

Git lives **only in this folder** (`Leadsignal_REI`); it is not part of the `lwg-tenant` repo.

**Remote (dbragg85):** this machine has **no** GitHub CLI, **no** SSH deploy key, and **no** token in the environment, so automated agents cannot push on your behalf until you authenticate once.

**Option A — script (PAT):** create a [personal access token](https://github.com/settings/tokens) for the **dbragg85** account (classic: `repo` scope; or fine-grained: repository creation + contents). Then in **your** terminal:

```bash
cd /Users/owner/LWG/Leadsignal_REI
export GITHUB_TOKEN=ghp_your_token_here
./scripts/publish-to-github.sh
```

The script creates `dbragg85/Leadsignal_REI` if needed, sets `origin` (without storing the token in `.git/config`), and pushes `main`.

**Option B — manual:** create an empty repo in the GitHub UI (**New repository** → owner **dbragg85**, name `Leadsignal_REI`, no README if you keep these commits), then:

```bash
cd /Users/owner/LWG/Leadsignal_REI
git remote add origin git@github.com:dbragg85/Leadsignal_REI.git
git push -u origin main
```

**Option C — GitHub CLI:** install [`gh`](https://cli.github.com/), run `gh auth login` as **dbragg85**, then `gh repo create Leadsignal_REI --private --source=. --remote=origin --push`.
