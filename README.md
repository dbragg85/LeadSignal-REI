# Leadsignal REI

Lead-signal workbench for **wholesale real estate** (off-market / investment houses): capture, score, and route opportunities.

This folder is the home for the Leadsignal_REI codebase. Add your app framework, data pipelines, and deployment config here as the product grows.

## Local setup

1. Choose your stack (e.g. Next.js, Python, or a small monorepo) and add the usual config files at the repo root.
2. Document required environment variables in a `.env.example` when you introduce secrets or third-party APIs.

## Repository

Git lives **only in this folder** (`Leadsignal_REI`); it is not part of the `lwg-tenant` repo.

**Remote:** create a **new** empty repository on GitHub under account **dbragg85** (for example name `Leadsignal_REI`), then connect and push:

```bash
cd /path/to/Leadsignal_REI
git remote add origin git@github.com:dbragg85/Leadsignal_REI.git
# or: https://github.com/dbragg85/Leadsignal_REI.git
git push -u origin main
```

Create the empty repo first in the GitHub UI (**New repository** → owner **dbragg85**, do not add a README/license if you already have commits here), or install [`gh`](https://cli.github.com/), run `gh auth login` as **dbragg85**, then from this directory run `gh repo create Leadsignal_REI --private --source=. --remote=origin --push`.
