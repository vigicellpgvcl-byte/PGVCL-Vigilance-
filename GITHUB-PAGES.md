# GitHub Pages version (monthly data update)

## One-time setup
1. Create a GitHub repository and upload everything in this folder (keep the `docs/` folder).
2. GitHub -> Settings -> Pages -> Source: "Deploy from a branch" -> Branch `main`, folder `/docs` -> Save.
3. After about a minute GitHub shows the dashboard link (https://YOUR_NAME.github.io/REPO_NAME/).

## Every month
1. Double-click `prepare-data.html` (opens in your browser, no internet or server needed).
2. Choose the master Excel, check the sheet, click **Check data**, verify the totals, click **Download master-data.pgv**.
3. GitHub -> open `docs/data/` -> **Add file -> Upload files** -> drop the new `master-data.pgv` (same name replaces the old one) -> Commit changes.
4. Wait 1-2 minutes, refresh the dashboard link. The same link now shows the new data.

## Targets
Default FY 2026-27 targets are in `docs/data/targets.json`. Edit that file on GitHub to change them.

## Notes
- This version has no login. Anyone with the link can open the dashboard and download `docs/data/master-data.pgv` (consumer-level data). GitHub Pages links are public even for private repositories.
- Admin-only pages (Update data, Edit targets, Squad-wise, Non-Consumer reports) are not part of this version.
- If you change anything inside `web/`, run `npm run build:static` to regenerate `docs/` (your data file in `docs/data/` is kept).
