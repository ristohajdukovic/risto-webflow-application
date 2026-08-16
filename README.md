# Risto Webflow Designer Application

A lightweight, static Webflow Designer application built with semantic HTML, CSS, and vanilla JavaScript. It deploys directly from the project root with no framework, package dependency, build command, or server runtime.

## Runtime files

- `index.html` — semantic scene, mobile action dock, five dialogs, Netlify contact form, metadata, and media elements.
- `styles.css` — responsive scene composition, dialogue surfaces, focus states, safe-area handling, forced-colors support, and reduced-motion rules.
- `application.js` — loader, delegated object interactions, dialog/focus state, progressive Netlify Form submission, and opt-in audio behavior.
- `netlify.toml` — root publishing, remote Image CDN allowlist, and conservative static headers.
- `assets/ASSET-MANIFEST.md` — exact requirements for the missing final scene and isolated object artwork.
- `custom.css` — retained only as an earlier reference file. It is not loaded by `index.html`; production rules live in `styles.css`.

## Local development

The Image CDN route is a Netlify platform feature, so use Netlify Dev when evaluating the scene image:

```powershell
netlify dev
```

For markup or JavaScript work that does not require the transformed scene image, any static server is sufficient:

```powershell
python -m http.server 8080
```

## Validation

```powershell
node --check application.js
netlify build --offline
```

The release QA matrix covers 1920×1080, 1440×1000, 1024×768, 768×1024, 844×390, 390×844, and 360×800, plus keyboard, touch, reduced motion, forced colors, image failure, and 200% zoom.

## Scene and responsive artwork

The current scene is a temporary, externally hosted 1448×1086 composite. Netlify Image CDN supplies negotiated responsive renditions at 480, 768, 1080, and 1448 pixels. The critical image is preloaded, has intrinsic dimensions, and is intentionally eager because it is the scene's LCP candidate.

Phone and tablet layouts use a deliberately framed crop between the compact heading and a persistent four-action dock. They do not reuse desktop hotspot coordinates. This is an interim art direction, not final mobile artwork. Replace the source with the original/licensed desktop and portrait exports specified in `assets/ASSET-MANIFEST.md`; do not use Growon assets.

When replacing the image:

1. Add versioned AVIF/WebP exports under `assets/images/scene/`.
2. Replace the Image CDN URL and responsive source list in both the preload and scene `<img>`.
3. Keep `width`, `height`, `sizes`, `fetchpriority="high"`, and the useful alternative text accurate.
4. Remove the remote AWS allowlist from `netlify.toml` after no remote scene request remains.

## Contact form

The contact dialog contains the statically detectable Netlify Form `webflow-designer-application` with Name, Email, Subject, Message, a honeypot, visible labels, required validation, and progressive enhancement.

- Without JavaScript, it remains reachable and uses a normal HTML POST.
- With JavaScript, it sends `application/x-www-form-urlencoded` data and shows success only after a successful HTTP response.
- A failed response keeps the form available for retry.

Form detection is a project setting and is currently disabled. It must be explicitly authorized, enabled, and followed by a new deploy before Netlify can register the form. Email/Slack/webhook notifications are configured separately in **Project configuration → Notifications**.

## Audio

Audio is off by default. All three audio elements use `preload="none"`, have no sources yet, and never autoplay. Add only licensed, compressed files under `assets/audio/`; keep optional interaction feedback gated behind the visible sound state.

## Performance budgets

- Initial transfer: at most 1 MiB at 390 px and 1440 px.
- JavaScript: target at most 30 KiB uncompressed.
- CSS: target at most 45 KiB uncompressed.
- LCP: under 2.5 seconds in the agreed mobile profile.
- CLS: under 0.05.
- TBT: under 100 ms.
- No initial audio request and no continuous JavaScript render loop.

The final-art pass must recheck image transfer size and LCP. Current source-file sizes above budget are reported in the Phase 6 handoff rather than hidden by a build/minification system.

## Draft deployment

Deploy previews are public by link. Use only a draft deploy; production requires separate written approval:

```powershell
netlify deploy
```

Never add `--prod` until the exact preview has been reviewed and approved.

## Known content dependencies

- Final licensed desktop and portrait scene artwork and aligned object layers.
- Final motivation letter, CV file, project media/case studies, contact details, and real project links.
- Optional licensed audio.
- Approved social sharing artwork before adding `og:image`.
- Netlify Form detection approval and notification configuration.
