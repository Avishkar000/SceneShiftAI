# SceneShift — AI Background Studio

SceneShift is a browser-based photo background editor. It uses the `@imgly/background-removal` image-segmentation engine to create a foreground cutout, then lets a visitor place that cutout on a studio colour, gradient, or user-selected scene image.

## Main features

- Choose a JPG, PNG, or WebP image by file picker, drag and drop, or Ctrl/Cmd + V paste.
- Compare the source and edited result with the before/after slider.
- Choose from 18 studio colours, 6 gradients, or upload a replacement background.
- Refine edge softness and toggle a ground shadow.
- Export a transparent PNG, a flattened JPG, or a transparent cutout; copy the result where clipboard image support is available.
- Restore images processed during the current browser session.

## Privacy and processing model

The selected photo is processed in the user's browser; this project does not upload it to a SceneShift application server. The image-segmentation code and model assets are fetched from external delivery infrastructure on first use and may be cached by the browser. The site also loads Google Fonts. Hosting providers may process normal web-request and security logs.

The project includes Privacy Policy, Terms and Conditions, About, Contact, Disclaimer, and How it Works pages. The privacy wording describes the current app behaviour and anticipated Google AdSense use. Review it against the actual services, consent setup, and laws that apply to the final deployment before publishing.

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
```

The first photo processed downloads the AI engine and model assets (the project documentation estimates roughly 80 MB); a stable internet connection is needed for the initial download.

## Build

```bash
npm run build      # outputs dist/
npm run preview    # preview the production build locally
```

The build uses `vite-plugin-singlefile` to bundle the application shell into `dist/index.html`; the sample photo and `robots.txt` remain static files.

## Deploy to Vercel

1. Extract this project and push the project folder to a GitHub repository.
2. In Vercel, choose **Add New → Project**, import that repository, and keep the detected Vite framework settings. The included `vercel.json` specifies `npm run build`, `dist`, and client-side route rewrites.
3. Deploy. No database, API server, or backend environment variables are required for the editor itself.
4. Open the deployed site's `/`, `/how-it-works`, `/about`, `/contact`, `/privacy-policy`, `/terms`, and `/disclaimer` routes and test each one.

## Set the contact email

The Contact and Privacy pages use `VITE_CONTACT_EMAIL`. Add this environment variable in **Vercel → Project → Settings → Environment Variables** with an email address that you actively monitor. Add the same variable to a local `.env` file when testing locally. Redeploy after changing environment variables. Do not deploy the example address from `.env.example` as your real contact address.

## Connect Google AdSense

AdSense approval cannot be guaranteed by adding pages or code. Google reviews the live site, the quality and originality of its content, navigation, and policy compliance. The project contains a single responsive ad placement that remains hidden until a real publisher ID and ad-unit slot ID are configured.

1. Apply for AdSense with the final, publicly accessible site URL and complete Google's site-ownership verification.
2. In Vercel, add `VITE_ADSENSE_CLIENT_ID` with the exact publisher ID Google provides (format: `ca-pub-...`). The build injects Google's site-verification meta tag into the HTML head and enables the AdSense loader. Do not use the placeholder from `.env.example`.
3. After Google approves the site and you create an ad unit in AdSense, add `VITE_ADSENSE_AD_SLOT_ID` with that ad unit's numeric slot ID. The current layout will then render the responsive ad placement below the editor content.
4. The build generates `/ads.txt` automatically from the valid `VITE_ADSENSE_CLIENT_ID`, using the standard Google seller record. After deployment, open `https://your-domain/ads.txt` and confirm the publisher number matches your AdSense account. Do not publish a fabricated publisher ID.
5. Configure a Google-certified consent management platform in AdSense for personalised ads to users in the EEA, UK, and Switzerland. Check the current requirements and your regional legal obligations before enabling ads.
6. Redeploy after setting or changing Vercel environment variables. Confirm the site is live and the ad placement is not misleading or close to controls that could cause accidental clicks.

The Privacy Policy already explains the possible use of Google advertising cookies and third-party identifiers. Update it if you enable additional analytics, advertising vendors, forms, storage, or any other data collection.

## Before requesting AdSense review

- Replace the contact email configuration with a real, monitored address.
- Deploy on a domain you control and verify that the website is accessible to reviewers without a login or password.
- Read every legal page and adjust it to match the real owner, contact details, hosting, and advertising settings.
- Test the editor on desktop and mobile, including first-run model download, retry, background image upload, PNG/JPG export, and all footer links.
- Publish useful original instructions and examples, not copied filler text. Keep the site fast, usable, and free of broken links.
- Do not click your own ads or ask visitors to click them.

## Licensing note

The original project README identifies `@imgly/background-removal` as AGPL-licensed. Review that package's current licence and any applicable model/asset terms before distributing or commercially operating modified versions of this project. This is a software-licensing point, separate from AdSense approval.

## Tech

React 19 · Vite 7 · Tailwind CSS 4 · @imgly/background-removal 1.7 (AGPL) · TypeScript
