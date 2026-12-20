# Replace the previous SceneShift UI on Vercel

This package contains the redesigned SceneShift UI together with the existing editor engine, legal/information pages, AdSense integration, Vercel routing, and build-time `ads.txt` generation.

## Safest replacement method (keep the existing Vercel project)

1. Download and extract this ZIP.
2. Make a backup of the GitHub repository currently connected to the SceneShift Vercel project.
3. Replace the repository's project files with the contents of this extracted `SceneShift-Vercel-Ready` folder. Keep the project root files (`package.json`, `package-lock.json`, `index.html`, `vercel.json`, `vite.config.ts`, `src/`, and `public/`).
4. Do **not** upload `.env` or `.env.local` to GitHub. This ZIP contains only a blank `.env.example` template.
5. Commit and push the replacement files to the same GitHub repository and branch that Vercel already watches.
6. Vercel should create a new deployment automatically. Check that it uses `npm run build` and `dist` as the output directory.
7. Because you are keeping the same Vercel project, its existing Vercel Environment Variables should remain saved. Confirm that `VITE_CONTACT_EMAIL`, `VITE_ADSENSE_CLIENT_ID`, and, if used, `VITE_ADSENSE_AD_SLOT_ID` are still present for Production before the deployment starts.
8. After the deployment is Ready, test `/`, `/about`, `/how-it-works`, `/contact`, `/privacy-policy`, `/terms`, `/disclaimer`, and `/ads.txt`.

## If you create a new Vercel project instead

Environment Variables belong to the Vercel project, not the ZIP. Add your real values again in the new project before deploying:

- `VITE_CONTACT_EMAIL`: your monitored public email address.
- `VITE_ADSENSE_CLIENT_ID`: your real `ca-pub-...` publisher ID.
- `VITE_ADSENSE_AD_SLOT_ID`: optional; use the real numeric slot ID only for the manual ad unit. Leave it unset for Auto ads only.

Then redeploy. Never use sample or invented publisher/slot IDs.

## Build settings

- Framework preset: Vite
- Install command: `npm install` (or Vercel's detected npm install)
- Build command: `npm run build`
- Output directory: `dist`

Do not delete or recreate the existing Vercel project just to change the UI. Keeping the same project preserves its domain and environment-variable configuration.
