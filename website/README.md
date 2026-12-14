# Anandan Mukherjee — portfolio

A standalone portfolio built with Vite, vanilla JavaScript, GSAP and Three.js. It has no WordPress, PHP, database, account, or CMS requirement.

## Run locally

```sh
npm ci
npm run dev -- --port 5173
```

Open the Local URL printed by Vite. For a production build:

```sh
npm run build
npm run preview -- --port 4173
```

Deploy the contents of `dist/` to static hosting when deployment is authorised. Source files must not be served in place of the build. Root-relative asset URLs assume the site is hosted at the root of its domain.

## Design and interaction

- A custom metallic road sculpture, rendered with Three.js, responds to the pointer and the perspective button.
- GSAP choreographs the opening and scroll-linked artwork. Native scrolling is retained.
- Three project showcases open keyboard-accessible native dialogs. Escape closes them and focus returns to the trigger.
- Responsive layouts cover phones, tablets and desktops; reduced motion is supported alongside a persistent motion switch.
- The WebGL experience loads separately, has a CSS fallback, caps rendering resolution, and pauses while offscreen or the document is hidden.
- All images and fonts are local. There are no analytics or tracking scripts.
- Contact uses the visitor's email client. The copy button has visible success and failure feedback; this site does not pretend to send messages.

## Content to maintain

- Main page and project art: `index.html`.
- Project dialog content and behaviour: `src/main.js`.
- Design tokens, layout and responsive rules: `src/style.css`.
- 3D road, lighting and interaction: `src/sculpture.js`.
- Self-hosted font declarations: `src/fonts.css`.

The content uses the owner's confirmed association with Matrixbreach, Vrixaa Connect and TCS. It does not invent job titles, tenure, client metrics, testimonials or detailed technical responsibilities. More specific case studies and TCS achievements can be added when supplied by the owner.

The former light design is retained locally in `.previous/`, which is excluded from the handoff archives.

## Sources and assets

- Owner's portrait and original TaskTopia interface: anandanmukh.in, wp-content/uploads/2023/06/.
- PDFMocha's actual interface: https://pdfmocha.com/site/workspace.png?v=3.
- Vrixaa Connect logo: https://vrixaa-connect.com/.
- Scenic photograph: https://www.pexels.com/photo/6083324/. This is illustrative Sikkim imagery, not a claim that it is the owner's photograph.
- Manrope and Bricolage Grotesque fonts: Google Fonts; licence files are in `licenses/`.
- Project art apart from the TaskTopia/PDFMocha images is an original visual interpretation, not an application screenshot.

Applied design and animation skills are installed at `../.agents/skills/`: Anthropic frontend-design, Vercel Labs web-animation-design, and GreenSock's core, timeline, ScrollTrigger and performance skills.

## Verification — 30 October 2026

Production build passed. Browser checks covered the live local site at 1280px, 390px and 320px widths, image loading, project dialogs and destination links, Escape dismissal, mobile navigation, email copying, motion switching, and successful WebGL rendering. No browser warnings or errors were observed during the final interaction checks.

Deployment, GitHub publishing and domain changes remain deferred. The live WordPress website was not replaced.
