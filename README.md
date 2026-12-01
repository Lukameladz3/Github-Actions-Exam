# GitHub Actions Exam: QA Todo App + Playwright CI/CD

<!-- After publishing, replace OWNER/REPO to get a live status badge -->
![CI](https://github.com/OWNER/REPO/actions/workflows/ci.yml/badge.svg?branch=main)

A small pet project for learning **GitHub Actions** for the KP1 qualification exam
("Azure DevOps / GitLab CI / GitHub Actions"). It contains:

- a tiny web app (login + todo list) and a zero-dependency Node.js server with a JSON API
- **Playwright + TypeScript** UI and API tests (Page Object Model, fixtures, tags)
- a **multi-stage CI/CD pipeline** with dynamic matrix, sharding, artifact transfer,
  merged reports, GitHub Pages deploy, releases and a required-check summary job
- extra workflows that demonstrate every syntax and logic feature the exam asks about

📘 **Study guide (Google Docs):** [GitHub Actions CI/CD Exam Prep (KP1) - Study Guide](https://docs.google.com/document/d/1hbEk0Reg-OAqfib1-3gQF5qXy_MpHLYbclXTjiay_t0/edit)
(same content as a spreadsheet with progress tick boxes: [Google Sheets version](https://docs.google.com/spreadsheets/d/1-1U3IBlWdePGDIryvQESEgLIKFe2qsYjd8MTkYCcdlA/edit))

## Pipeline overview (`.github/workflows/ci.yml`)

```
Stage 0 prepare ─┐                      decides WHAT to test (dynamic matrix)
Stage 1 build  ──┼─> Stage 2 test ─────> Stage 3 report ──> Stage 4 deploy-report (Pages, main only)
                 │   (browsers x shards                  └─> Stage 5 release (only on v* tags)
                 │    + API job)
                 └──────────────────────────────────────────> Stage 6 summary (always, required check)

Artifacts:  build  --app-build-->              test, release
            test   --blob-report-*-->          report
            test   --test-results-* (failure)  (download to debug: traces, screenshots, videos)
            report --playwright-html-report--> deploy-report
            report --junit-results
```

| Trigger | What runs |
|---|---|
| Pull request to `main` | Chromium (2 shards) + API |
| Push to `main` / `release/**` | Chromium + Firefox (2 shards each) + API |
| Manual (`workflow_dispatch`) | Your choice of suite (all / smoke / regression), browser(s), optional base URL, debug logs |
| Tag `v*.*.*` | Full pipeline + GitHub Release with the zipped build |

## All workflow files

| File | Demonstrates |
|---|---|
| `.github/workflows/ci.yml` | Main multi-stage pipeline (see above) |
| `.github/workflows/reusable-playwright.yml` | Reusable workflow (`on: workflow_call`) with inputs, secrets, outputs |
| `.github/workflows/nightly-regression.yml` | `schedule` (cron) + calling the reusable workflow in a matrix + `secrets: inherit` |
| `.github/workflows/post-ci-notify.yml` | Workflow chaining with `workflow_run` |
| `.github/workflows/syntax-playground.yml` | Every logical construct: `if`, operators, status functions, expression functions, matrix include/exclude, env files, workflow commands, shells, job outputs, services, containers |
| `.github/actions/setup-project/action.yml` | Composite action (Node + npm cache + Playwright browser cache) |
| `.github/dependabot.yml` | Weekly updates of action versions and npm packages |

## Run locally

```bash
npm ci
npx playwright install --with-deps chromium
npm run typecheck
npm run build                 # creates dist/ with build-info.json
npm run test:chromium         # Chromium UI tests + API tests (17 tests)
npm run test:smoke            # only @smoke tests
npm run report                # open the HTML report
npm start                     # app at http://localhost:3000
```

## Publish to GitHub

1. Create a **public** repository on GitHub (free Actions minutes and free Pages), without a README.
2. Push this folder:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: QA Todo App + CI"
   git branch -M main
   git remote add origin https://github.com/<you>/<repo>.git
   git push -u origin main
   ```
   (or GitHub Desktop: *File > Add local repository > Publish repository*)
3. Open the **Actions** tab: the CI pipeline starts automatically.
4. Optional extras:
   - **Report on GitHub Pages:** *Settings > Pages > Source: GitHub Actions*, then
     *Settings > Secrets and variables > Actions > Variables*: `DEPLOY_REPORT = true`.
   - **Branch protection:** require the status check `6. Pipeline summary` on `main`.
   - **Slack notification for nightly runs:** add secret `SLACK_WEBHOOK_URL`.
   - **Release:** `git tag v1.0.0 && git push origin v1.0.0`.
   - Replace `OWNER/REPO` in the badge at the top of this file.

## Project structure

```
app/                      static web app (index.html, app.js, styles.css)
server/server.js          Node server: static files from APP_DIR + /api/health, /api/todos
scripts/build.js          "build": copies app/ to dist/ and stamps build-info.json
scripts/junit-summary.js  JUnit XML -> job summary table + step outputs
tests/pages/              Page Objects (LoginPage, TodoPage)
tests/fixtures.ts         custom fixtures (loginPage, todoPage, loggedInTodoPage)
tests/ui/                 UI tests (login, todo) tagged @smoke / @regression
tests/api/                API tests using the request fixture
playwright.config.ts      CI-aware config (retries, workers, blob/github reporters, webServer)
```
