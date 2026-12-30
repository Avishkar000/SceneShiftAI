import { useEffect, type ReactNode } from "react";
import AdSenseIntegration from "./AdSenseIntegration";
import FooterStrip from "./FooterStrip";
import TopBar from "./TopBar";
import { getGuidePage } from "./Guides";
import type { EngineStatus } from "@/lib/types";

const updated = "December 30, 2026";
const contactEmail = import.meta.env.VITE_CONTACT_EMAIL?.trim();

function PageShell({ children }: { children: ReactNode }) {
  const pageMeta: Record<string, { title: string; description: string }> = {
    "/about": { title: "About SceneShift", description: "Learn about SceneShift, its browser-based AI background editor, features, and privacy-minded image processing." },
    "/how-it-works": { title: "How to Change a Photo Background", description: "Step-by-step instructions, editing tips, export choices, and troubleshooting for the SceneShift AI background changer." },
    "/contact": { title: "Contact SceneShift", description: "Contact the SceneShift website maintainer for support, feedback, or privacy questions." },
    "/privacy-policy": { title: "Privacy Policy", description: "Read how SceneShift processes images, handles technical data, and may use advertising cookies and third-party services." },
    "/terms": { title: "Terms and Conditions", description: "Review the terms for accessing and using the SceneShift browser-based photo background editor." },
    "/disclaimer": { title: "Disclaimer", description: "Important information about AI background editing results, external services, and advertising on SceneShift." },
  };
  useEffect(() => {
    const path = window.location.pathname.replace(/\/+$/, "").toLowerCase() || "/";
    const meta = pageMeta[path];
    if (!meta) return;
    document.title = `${meta.title} | SceneShift`;
    let description = document.querySelector('meta[name="description"]');
    if (!description) {
      description = document.createElement("meta");
      description.setAttribute("name", "description");
      document.head.appendChild(description);
    }
    description.setAttribute("content", meta.description);
  }, []);

  return (
    <div className="relative flex min-h-screen flex-col">
      <TopBar engine={"idle" as EngineStatus} working={false} onWarmup={() => undefined} warming={false} hideWarmup />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 lg:py-14">
        {children}
      </main>
      <AdSenseIntegration />
      <FooterStrip />
    </div>
  );
}

function PageHeading({ eyebrow, title, intro }: { eyebrow: string; title: string; intro: string }) {
  return (
    <header className="mb-9 border-b border-white/10 pb-7">
      <p className="label-tech mb-3 text-zinc-400">{eyebrow}</p>
      <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl">{title}</h1>
      <p className="mt-4 max-w-3xl text-base leading-7 text-zinc-400">{intro}</p>
      <p className="mt-4 font-mono text-[11px] uppercase tracking-wider text-zinc-500">Last updated: {updated}</p>
    </header>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mb-8">
      <h2 className="mb-3 text-xl font-medium text-white">{title}</h2>
      <div className="space-y-3 text-sm leading-7 text-zinc-400">{children}</div>
    </section>
  );
}

function ContactLink() {
  return contactEmail ? (
    <a className="text-white underline decoration-white/35 underline-offset-4 hover:decoration-white" href={`mailto:${contactEmail}`}>
      {contactEmail}
    </a>
  ) : (
    <span className="text-warn">A public contact email has not been configured yet.</span>
  );
}

export function AboutPage() {
  return (
    <PageShell>
      <PageHeading
        eyebrow="About SceneShift"
        title="A practical workspace for changing photo backgrounds."
        intro="SceneShift is a browser-based AI background studio. It helps you isolate a subject in a photograph, choose a replacement backdrop, refine the composite, and export the result."
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <article className="panel p-6">
          <p className="label-tech mb-2 text-zinc-400">What it does</p>
          <h2 className="text-xl font-medium text-white">Cut out. Compose. Export.</h2>
          <p className="mt-3 text-sm leading-7 text-zinc-400">Choose a JPG, PNG, or WebP image. SceneShift runs an image-segmentation model in your browser, then lets you use studio colours, gradients, or a background image of your choice. You can adjust edge softness and add a ground shadow before downloading.</p>
        </article>
        <article className="panel p-6">
          <p className="label-tech mb-2 text-zinc-400">Privacy-minded design</p>
          <h2 className="text-xl font-medium text-white">Your photo stays in the browser.</h2>
          <p className="mt-3 text-sm leading-7 text-zinc-400">The editor processes the selected photo locally in your browser. The AI code and model files are fetched from external delivery services when needed, but the photo itself is not uploaded to a SceneShift application server.</p>
        </article>
      </div>
      <Section title="Who made SceneShift?"><p>The creator credit shown in the site footer is “Created by Avishkar”.</p></Section>
      <Section title="Questions or feedback?"><p>Use the <a className="text-white underline underline-offset-4" href="/contact">Contact page</a> to reach the site maintainer.</p></Section>
      <a href="/" className="inline-flex rounded-full bg-white px-5 py-2.5 text-sm font-medium text-black hover:bg-zinc-200">Open the editor</a>
    </PageShell>
  );
}

export function HowItWorksPage() {
  return (
    <PageShell>
      <PageHeading
        eyebrow="SceneShift guide"
        title="How to change a photo background"
        intro="A step-by-step guide to preparing an image, replacing its background, and exporting a clean result with SceneShift."
      />
      <ol className="space-y-5">
        {[
          ["1. Choose a clear subject photo", "Open the editor and select a JPG, PNG, or WebP image. A well-lit subject with a visible outline generally gives the segmentation model more useful visual information. You can also drag a file into the upload area or paste an image with Ctrl+V."],
          ["2. Let the AI model prepare the cutout", "On the first run, the browser downloads the image-segmentation code and model files. This can take time and requires an internet connection. Processing then runs locally in your browser. Keep the tab open while the progress indicator is active."],
          ["3. Choose a replacement background", "Select one of the built-in studio colours, try a gradient, or upload your own scene image. Use a background that contrasts with the subject so the subject remains easy to see."],
          ["4. Refine the edges and shadow", "Adjust edge softness to reduce a harsh cutout boundary. Turn the ground shadow on or off depending on the lighting and style of your chosen background. Use the before-and-after comparison to review the result."],
          ["5. Export the finished image", "Download a PNG when you need transparency, or a JPG for a flattened image. You can also download the transparent subject cutout separately or copy the composite when your browser supports clipboard image access."],
        ].map(([title, copy]) => (
          <li key={title} className="panel p-5 sm:p-6">
            <h2 className="font-display text-lg font-bold text-paper">{title}</h2>
            <p className="mt-2 text-sm leading-7 text-muted">{copy}</p>
          </li>
        ))}
      </ol>
      <Section title="Troubleshooting"><p><strong className="text-paper">The first run is taking a long time:</strong> the AI model must be downloaded once. Use a stable connection and wait for the progress display to finish.</p><p><strong className="text-paper">The model download fails:</strong> refresh the page, check your connection, temporarily disable network filters that block the model CDN, and retry.</p><p><strong className="text-paper">The cutout edge looks rough:</strong> try a higher-resolution, well-lit image with a clear separation between the subject and its original background. Adjust edge softness after processing.</p><p><strong className="text-paper">Export does not start:</strong> check whether your browser blocks downloads or clipboard access. Use the PNG or JPG download button as an alternative to clipboard copying.</p></Section>
      <Section title="Image and usage rights"><p>Only upload images that you own or are authorised to edit. You are responsible for respecting copyright, privacy, publicity, and other rights when editing or publishing an image.</p></Section>
      <a href="/" className="inline-flex rounded-full bg-white px-5 py-2.5 text-sm font-medium text-black hover:bg-zinc-200">Try SceneShift</a>
    </PageShell>
  );
}

export function ContactPage() {
  return (
    <PageShell>
      <PageHeading eyebrow="Contact" title="Get in touch" intro="Send product feedback, report a reproducible editor problem, or ask a question about privacy or this website. The contact address below is the monitored email configured for this deployment." />
      <section className="panel max-w-2xl p-6 sm:p-8">
        <h2 className="font-display text-xl font-bold text-paper">Email the site maintainer</h2>
        <p className="mt-3 text-sm leading-7 text-muted">For support or privacy requests, contact:</p>
        <p className="mt-2 text-sm"><ContactLink /></p>
        <p className="mt-4 text-sm leading-7 text-muted">For technical support, include your browser name and version, device type, the steps that led to the problem, and any error message. Do not email private photographs, passwords, payment details, or other sensitive information unless it is essential and you are comfortable sharing it.</p>
        {!contactEmail && <p className="mt-4 rounded-lg border border-warn/30 bg-warn/5 p-3 text-sm leading-6 text-muted">Before publishing, set the <code className="text-paper">VITE_CONTACT_EMAIL</code> environment variable to an email address that you monitor. The address will then appear here as a working email link.</p>}
        {contactEmail && <a className="mt-5 inline-flex rounded-full bg-white px-5 py-2.5 text-sm font-medium text-black hover:bg-zinc-200" href={`mailto:${contactEmail}?subject=SceneShift%20website%20feedback`}>Send an email</a>}
      </section>
    </PageShell>
  );
}

export function PrivacyPage() {
  return (
    <PageShell>
      <PageHeading eyebrow="Legal" title="Privacy Policy" intro="This policy explains what information may be processed when you visit SceneShift, use the background editor, or view advertisements on this website." />
      <Section title="1. Information processed by the editor"><p>When you select or paste a source photo, the browser reads that file and runs the foreground-segmentation and composition steps on your device. A custom background image selected in the editor is also read by the browser for local composition. This project does not send either selected image to a SceneShift application server, does not provide user accounts, and does not maintain a server-side photo library. The browser may hold image data in memory while the editor is open; refreshing or closing the tab ends the current editor session.</p><p>The browser downloads the editor code and AI model assets on demand from external content-delivery infrastructure, including jsDelivr and IMG.LY services. Those providers receive the technical information normally included in a browser request, such as an IP address, requested resource, browser details, and request time. The browser may cache model files according to its own cache settings.</p></Section>
      <Section title="2. Information from hosting and service providers"><p>The website is intended to be hosted on Vercel. Vercel and other infrastructure providers may process technical request data, such as IP address, browser/device information, timestamps, and security or diagnostic logs, as part of delivering and protecting the website. Review the provider's own privacy information for its handling of that data.</p><p>The website also loads web fonts from Google Fonts. A request to an external font service may disclose connection information such as your IP address to that provider.</p><p>This release does not include a SceneShift account system, a first-party analytics product, or a first-party server-side photo library. The application does not need a user account to process an image.</p></Section>
      <Section title="3. Cookies, advertising, and third-party vendors"><p>The production build is configured with a Google AdSense publisher identifier and a responsive ad placement. The AdSense script is requested when the publisher identifier is configured; an ad placement is rendered when an ad-unit slot is also configured. Whether Google actually serves an advertisement depends on the account, site review, ad settings, and Google's ad-delivery systems. When Google advertising is active, Google and its advertising partners may use cookies, IP addresses, device or browser information, and other identifiers to deliver, measure, limit, and personalise advertising, subject to the user's settings and applicable requirements.</p><p>Third-party vendors, including Google, may use cookies to serve ads based on prior visits. You can manage personalised advertising through <a className="text-white underline underline-offset-4" href="https://www.google.com/settings/ads" target="_blank" rel="noreferrer">Google Ads Settings</a>. You can also visit <a className="text-white underline underline-offset-4" href="https://www.aboutads.info/choices/" target="_blank" rel="noreferrer">aboutads.info</a> for additional opt-out information. The availability and effect of these controls depend on your region, browser, and the relevant provider.</p><p>This codebase does not currently integrate a separate advertising network. If another advertising, analytics, or measurement provider is added later, this policy should be updated to identify the service and describe its data practices before it is enabled.</p></Section>
      <Section title="4. Consent and regional privacy rights"><p>The application repository does not include its own cookie-consent banner or consent-management platform. The publisher must configure an appropriate consent solution in AdSense and meet the consent and disclosure requirements that apply to the site's visitors and advertising configuration. For personalised ads in the European Economic Area, the United Kingdom, and Switzerland, Google requires publishers to use a Google-certified consent management platform (CMP) integrated with the IAB Transparency and Consent Framework. Do not enable a personalised-ad configuration for a region until the required consent controls are correctly configured.</p><p>Depending on your location, you may have rights to access, correct, delete, restrict, or object to certain processing of personal information. Contact the site maintainer to make a request.</p></Section>
      <Section title="5. Children's privacy"><p>SceneShift is a general-purpose image editing website and is not intended to be directed to children under 13. The site does not ask users to create accounts or provide their date of birth.</p></Section>
      <Section title="6. Data security and retention"><p>Photos selected in the editor are handled in the browser session and are not stored on a SceneShift application server by this application. Closing or refreshing the tab clears the current editor session, although downloaded exports and browser-cached model resources may remain on your device under your browser's normal behaviour. Hosting, font, model-delivery, and advertising providers process their own requests under their respective terms and retention practices. No website can guarantee absolute security of information transmitted over the internet.</p></Section>
      <Section title="7. Changes to this policy"><p>This policy may be updated when the website's features, hosting, advertising arrangements, or legal obligations change. The updated date at the top of this page indicates the latest revision.</p></Section>
      <Section title="8. Contact"><p>For privacy questions or requests, contact the site maintainer at <ContactLink />.</p></Section>
      <p className="mt-8 border-t border-line-soft pt-5 text-xs leading-6 text-faint">Related information: <a className="text-white underline underline-offset-4" href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noreferrer">How Google uses data when you use its partners' sites or apps</a>.</p>
    </PageShell>
  );
}

export function TermsPage() {
  return (
    <PageShell>
      <PageHeading eyebrow="Legal" title="Terms and Conditions" intro="These terms govern your access to and use of the SceneShift website and its browser-based photo background editor." />
      <Section title="1. Acceptance of these terms"><p>By accessing or using SceneShift, you agree to these terms. Do not use the website if you do not agree with them.</p></Section>
      <Section title="2. What the service does"><p>SceneShift provides a browser-based image editing tool that attempts to separate a foreground subject from a photograph and composite it with a replacement background. Processing quality depends on the source image, browser, device, available memory, and successful retrieval of the AI model. Features may change or be unavailable from time to time.</p></Section>
      <Section title="3. Your images and permissions"><p>You retain responsibility for the images you select and the results you create. You must own the relevant rights or have permission to use, edit, and publish each image. Do not upload or process images in a way that violates copyright, privacy, publicity, confidentiality, or other rights, or applicable law.</p><p>Image processing occurs in your browser. You are responsible for keeping your device and browser secure and for managing any files you download.</p></Section>
      <Section title="4. Acceptable use"><p>You may not use the website to create or distribute unlawful, deceptive, abusive, defamatory, infringing, or otherwise harmful material; attempt to disrupt the site; interfere with its security; or misuse the service or its infrastructure.</p></Section>
      <Section title="5. Intellectual property"><p>The website's design, branding, text, and software components are protected by applicable intellectual-property laws. Third-party libraries, models, fonts, and assets remain subject to their own licences and terms. These terms do not transfer ownership of your original photographs to the site operator.</p></Section>
      <Section title="6. No guarantee of results"><p>The editor is provided on an “as is” and “as available” basis to the extent permitted by law. We do not guarantee uninterrupted access, perfect subject detection, compatibility with every device, or that exported images will meet a particular professional or commercial requirement. Review the result before relying on or publishing it.</p></Section>
      <Section title="7. Third-party services and advertising"><p>The website may rely on third-party hosting, font, content-delivery, AI model, and advertising providers. Those services are governed by their own terms and privacy policies. Advertisements, if enabled, do not constitute an endorsement of the advertised products or services.</p></Section>
      <Section title="8. Limitation of liability"><p>To the maximum extent permitted by applicable law, the site operator is not liable for indirect, incidental, special, consequential, or punitive losses, or loss of data, profits, or business arising from use of or inability to use the website. Nothing in these terms excludes liability that cannot lawfully be excluded.</p></Section>
      <Section title="9. Changes and availability"><p>Features may be modified, suspended, or discontinued. These terms may also be updated. Continued use after updated terms are published means you accept the revised terms, to the extent permitted by law.</p></Section>
      <Section title="10. Governing law and contact"><p>These terms are subject to applicable laws. Any mandatory consumer or local legal rights that cannot be waived remain unaffected. For questions about these terms, contact <ContactLink />.</p></Section>
    </PageShell>
  );
}

export function DisclaimerPage() {
  return (
    <PageShell>
      <PageHeading eyebrow="Legal" title="Disclaimer" intro="Important information about the limits of the SceneShift editor and the third-party services it uses." />
      <Section title="Editing results"><p>AI-based background removal is an automated process and may produce incomplete, inaccurate, or uneven edges. SceneShift does not guarantee a particular result. Check each image before using it for personal, business, identification, or professional purposes.</p></Section>
      <Section title="No professional advice"><p>Content on this website is provided for general product guidance only. It is not legal, financial, medical, or other professional advice.</p></Section>
      <Section title="External services"><p>SceneShift may load model assets, fonts, hosting services, and advertisements from third parties. The site operator does not control all third-party services and is not responsible for their independent content, availability, or policies.</p></Section>
      <Section title="Advertising disclosure"><p>If Google AdSense or another advertising provider is enabled, advertisements may appear on the website. The presence of an advertisement is not a recommendation or guarantee of the advertised product or service.</p></Section>
    </PageShell>
  );
}

export function getInfoPage(pathname: string) {
  const path = pathname.replace(/\/+$/, "").toLowerCase() || "/";
  switch (path) {
    case "/about": return <AboutPage />;
    case "/how-it-works": return <HowItWorksPage />;
    case "/contact": return <ContactPage />;
    case "/privacy-policy": return <PrivacyPage />;
    case "/terms": return <TermsPage />;
    case "/disclaimer": return <DisclaimerPage />;
    default: return getGuidePage(path);
  }
}
