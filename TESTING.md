# Test SceneShift locally on Windows

## Quick start

1. Extract the complete ZIP folder (do not run the project from inside the ZIP preview).
2. Install the current Node.js LTS release from <https://nodejs.org/> if Node.js and npm are not already installed.
3. Double-click `START-LOCAL.bat` inside the extracted `SceneShift-Vercel-Ready` folder.
4. The first run installs dependencies and requires internet access. When Vite starts, the browser opens at <http://localhost:5173>.
5. Keep the command window open while testing. Press `Ctrl+C` in that window to stop the local site.

## What to test

- The homepage loads and the sample image appears.
- Click the sample image/demo action and confirm the example image enters the editor.
- Upload a JPG, PNG, or WebP image you have permission to use.
- On the first real image, allow the background-removal model to download. This is a large first-run download (the README estimates roughly 80 MB) and needs a stable internet connection.
- Check that the background is removed, then try a studio colour, gradient, and uploaded background.
- Test edge softness, shadow, before/after comparison, and the PNG/JPG/transparent-cutout export options.
- Test the footer pages: `/how-it-works`, `/about`, `/contact`, `/privacy-policy`, `/terms`, and `/disclaimer`.
- Resize the browser to check the mobile layout.

## Test the production build

Open a terminal in this folder and run:

```bash
npm install
npm run build
npm run preview
```

Then open the preview address printed by Vite (normally <http://localhost:4173>).

## Notes

- The AI model is fetched on first use; the editor cannot complete background removal while offline until its required assets are available.
- The contact page asks for `VITE_CONTACT_EMAIL` until you set a real address in a local `.env` file or the Vercel project settings.
- AdSense is intentionally inactive until real publisher and ad-unit IDs are configured. Do not put placeholder values into a live deployment.
- A local test is not an AdSense approval test. Google reviews the publicly accessible deployed website.
