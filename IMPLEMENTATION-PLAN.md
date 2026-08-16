# Implementation plan

Plan date: 2026-07-26  
Source audit: `AUDIT-GROWON-COMPARISON.md`  
Project root: `C:\Users\User\risto-webflow-application`  
Production site: <https://sunny-pithivier-d05240.netlify.app/>

## Target outcome

Create a finished, recruiter-focused Webflow Designer application that feels like one authored analogue world: a late-1980s Yugoslav working desk with an Iskra telephone and lamp, typewriter, CV, project dossier, and radio or gramophone. The scene should gain Growon-like pacing, spatial continuity, object feedback, and mobile intentionality without reproducing Growon's assets, code, copy, typefaces, branding, or heavy WebGL implementation.

The recruiter must always have four direct, semantic actions:

1. Motivation letter
2. CV
3. Projects
4. Contact

Each action opens its destination in one click, tap, or keyboard activation. Scene exploration is enhancement, never a prerequisite.

## Technical decisions and limits

- Keep one static `index.html`, one authored `styles.css`, and one authored `application.js` as the application core.
- Use CSS transitions/keyframes for state styling and the Web Animations API for short coordinated sequences that need cancellation, reversal, or object-origin geometry.
- Do not add an animation library at this stage. The proposed sequences are small enough to remain clearer in native code. A library would require a separate, evidence-based proposal and user approval.
- Use a layered 2.5D scene: responsive base artwork plus a few tightly cropped transparent object overlays. Do not use canvas, WebGL, Three.js, a game loop, a framework, npm packages, a bundler, or a build step.
- Keep native `<button>` controls and existing dialog semantics. Do not turn scene objects into non-semantic click regions.
- Host only original, commissioned, public-domain, or properly licensed assets locally. Record source and licence details in `asset-list.md`.
- Keep Netlify publishing the project root with no build command, functions, redirects, or environment variables.
- Treat sound as optional. If approved, it remains off by default and loads only after explicit interaction. If approved audio is unavailable, remove the sound promise from the interface.
- Preserve the current performance advantage. Growon's pacing and feedback are the reference; its payload and main-thread cost are not.

## Proposed file and asset map

Existing core files remain the source of truth:

- `index.html` — scene, direct actions, dialogs, content, form, media elements, and metadata.
- `styles.css` — tokens, responsive composition, component states, animation, and reduced-motion fallbacks.
- `application.js` — loader, state transitions, dialog lifecycle, focus handling, restrained scene motion, form submission, and optional audio.
- `netlify.toml` — root publishing and narrowly scoped headers only.
- `README.md` — content/asset replacement instructions, local testing, and release checklist.
- `asset-list.md` — asset provenance, licences, creators, and export notes.

Proposed final assets use manually versioned filenames so browser caching can be safe without a build system:

```text
assets/
  images/
    scene/
      desk-v1-desktop-1600.avif
      desk-v1-desktop-1600.webp
      desk-v1-desktop-1024.avif
      desk-v1-desktop-1024.webp
      desk-v1-mobile-780.avif
      desk-v1-mobile-780.webp
      object-v1-typewriter.webp
      object-v1-cv.webp
      object-v1-dossier.webp
      object-v1-telephone.webp
      object-v1-radio.webp
      object-v1-lamp-glow.webp
    projects/
      project-01-v1.webp
      project-02-v1.webp
      project-03-v1.webp
  documents/
    risto-cv-v1.pdf
  audio/                         # only if sound is approved
    ambience-v1.mp3
    radio-static-v1.mp3
    telephone-ring-v1.mp3
  icons/
    favicon-v1.svg
    share-card-v1.webp
```

The transparent object overlays must be tightly cropped rather than full-canvas duplicates. This keeps the scene legible and the transfer budget realistic. If the source artwork cannot yield clean overlays, use localized CSS light, shadow, and highlight effects instead of fabricating poor cut-outs.

## Status conventions

- **Can complete now?** describes whether the required inputs are already available, not permission to edit during this planning task. No website changes or deployments are part of this document's creation.
- **Yes** means implementation can begin with current project inputs.
- **Partly** means engineering can begin, but final completion depends on approved content or art.
- **No** means a named dependency, user-supplied material, Netlify setting, or deployment approval is still required.
- **Artwork required** means a final image, document, audio file, or other authored media asset is needed; CSS-only treatment is marked “No.”

## Phase 1 — Scene composition and visual foundation

Phase goal: fix the current interaction blockers, establish a clear information hierarchy, and replace the annotated-prototype feel with a coherent, locally hosted scene.

| ID | Task | Exact files affected | Acceptance criteria | Dependencies | Artwork required | Can complete now? | User review required |
|---|---|---|---|---|---|---|---|
| 1.1 | Repair the scene's pointer and stacking contract before visual changes. | `styles.css` | `.app-intro` never intercepts a hotspot; all four recruiter actions activate naturally by pointer at 1440 × 1000, 1024 × 768, and 390 × 844; keyboard behaviour remains unchanged; no use of programmatic activation is needed in tests. | None. | No. | Yes. | No; this is a verified functional defect. |
| 1.2 | Recompose the intro into a compact application identity and four-action index. | `index.html`, `styles.css` | The title and short positioning line occupy verified negative space; Motivation, CV, Projects, and Contact each remain a visible direct button; the index does not cover an object at any target viewport; sound and Info are visually secondary. | 1.1. | No. | Yes. | Yes — approve copy density, placement, and recruiter-first hierarchy. |
| 1.3 | Produce and license the final desk artwork package. | `assets/images/scene/desk-v1-desktop-1600.avif`, `assets/images/scene/desk-v1-desktop-1600.webp`, `assets/images/scene/desk-v1-desktop-1024.avif`, `assets/images/scene/desk-v1-desktop-1024.webp`, `assets/images/scene/desk-v1-mobile-780.avif`, `assets/images/scene/desk-v1-mobile-780.webp`, `asset-list.md` | Artwork is original or licensed; it visibly supports the Yugoslav 1980s desk concept and the named Iskra/office objects; desktop and mobile crops preserve a clear copy zone and all four target objects; no Growon property is included; provenance and licence are documented; exports meet the Phase 6 image budget. | Final scene source and licence information from the user/artist. | Yes. | No. | Yes — this is the primary art-direction gate. |
| 1.4 | Localize the responsive scene and remove the external Webflow/AWS dependency. | `index.html`, `styles.css`, the six `assets/images/scene/desk-v1-*` files listed in 1.3 | A `<picture>` supplies AVIF with WebP fallback; intrinsic dimensions are present; desktop and mobile sources switch at the agreed breakpoint; the scene has useful alternative text; no scene request goes to Webflow, AWS, Growon, or another third-party host; image failure leaves the four direct actions usable. | 1.3. | Yes. | No. | Yes — approve the rendered crops at all three audit sizes. |
| 1.5 | Replace large dashed target rectangles with object-anchored markers and shared geometry variables. | `index.html`, `styles.css` | Each core target remains a native button with an always-readable name in the direct index; scene markers are small and do not obscure objects; hover/focus labels identify the object and destination; coordinates are stored as named CSS custom properties rather than duplicated across selectors; focus outlines remain visible. | 1.2, 1.4. | No. | Partly — structure can be built; final coordinates require final art. | Yes — approve the balance of clarity and mystery. |
| 1.6 | Establish a restrained visual token system and authored typography hierarchy. | `styles.css` | Color, spacing, timing, elevation, border, and type values are defined once as custom properties; the interface uses no more than three type roles; headings use responsive `clamp()` sizing; body text stays 45–75 characters per line; the default plan uses intentional system stacks and adds no remote or unlicensed font. | 1.2. | No. | Yes. | Yes — approve the final type tone before content is fitted. |
| 1.7 | Build the analogue/modern visual foundation with CSS lighting and material layers. | `index.html`, `styles.css` | Scene shade, film grain, lamp glow, paper surfaces, glass/terminal accents, and modern control chrome share one palette; decorative layers are `aria-hidden`; contrast remains readable over every crop; no large raster texture or continuous animation is introduced. | 1.4, 1.6. | No; the lamp overlay in 1.8 is optional enhancement. | Partly. | Yes — visual foundation approval closes Phase 1. |
| 1.8 | Prepare object overlays only where they materially improve feedback. | `assets/images/scene/object-v1-typewriter.webp`, `assets/images/scene/object-v1-cv.webp`, `assets/images/scene/object-v1-dossier.webp`, `assets/images/scene/object-v1-telephone.webp`, `assets/images/scene/object-v1-radio.webp`, `assets/images/scene/object-v1-lamp-glow.webp`, `asset-list.md` | Each overlay is original/licensed, tightly cropped, visually aligned to the final base scene, transparent, and individually under 80 KiB where practical; the total initial overlay transfer is at most 250 KiB; any overlay that cannot blend convincingly is rejected in favour of CSS-only feedback. | 1.3, approved Phase 2 interaction storyboard. | Yes. | No. | Yes — approve one proof-of-concept object before exporting the full set. |

### Phase 1 review gate

Approve the desktop composition, mobile crop direction, four-action hierarchy, type system, and one representative object overlay. Do not proceed to full motion production until this still-state gate is approved.

## Phase 2 — Loading, entrance, hover, cursor, and object motion

Phase goal: make the world respond with a few high-signal interactions while remaining fast, calm, and fully usable without motion.

| ID | Task | Exact files affected | Acceptance criteria | Dependencies | Artwork required | Can complete now? | User review required |
|---|---|---|---|---|---|---|---|
| 2.1 | Make loading progress reflect real readiness. | `index.html`, `styles.css`, `application.js` | The loader waits for the critical scene image's load and `decode()` when supported; it has an error/timeout escape; it does not imply exact byte progress; direct actions are not focusable behind it; on a warm cache it does not impose an artificial long delay; reduced motion gets a direct reveal. | 1.4. | No. | Partly. | No, provided the timing budgets are met. |
| 2.2 | Add a short, staged entrance sequence. | `styles.css`, `application.js` | After scene readiness, shade/light, intro, object markers, and secondary controls enter in two or three deliberate stages; total choreography is at most 900 ms after readiness; the page is interactive by the time controls appear; cancellation leaves a valid final state; no animation library is used. | 2.1, 1.7. | No. | Partly. | Yes — approve pacing on desktop and mobile recordings. |
| 2.3 | Implement one distinct hover/focus response per object. | `index.html`, `styles.css`, `application.js`, the approved `assets/images/scene/object-v1-*.webp` files | Typewriter: restrained paper/key lift; CV: paper edge lift; dossier: small folder shift; telephone: dial/highlight pulse; radio: tuning glow; lamp: ambient glow only. Every response works for hover and keyboard focus, clearly confirms the same destination, stays within roughly 2–8 px/3° motion, and settles without looping. | 1.5, 1.8. | Yes for accepted overlays; CSS-only fallback is allowed. | No. | Yes — approve interaction tone and physical plausibility. |
| 2.4 | Add low-amplitude pointer parallax without a permanent game loop. | `styles.css`, `application.js` | Pointer position updates CSS variables through one scheduled `requestAnimationFrame`; scene movement is capped at 6 px and 1°; no forced synchronous layout occurs on every pointer event; parallax is disabled on coarse pointers, narrow screens, hidden tabs, and reduced motion; no idle CPU work remains when the pointer is still. | 1.4, 1.7. | No. | Partly. | Yes — approve amplitude; it should be felt before it is noticed. |
| 2.5 | Add contextual target feedback while retaining the native cursor. | `index.html`, `styles.css`, `application.js` | The browser cursor remains native; a compact label/status chip names the active object and action on hover or focus; it remains inside the viewport; it is absent on touch; it never covers the target, traps focus, or becomes required to understand the four actions. | 1.5. | No. | Yes. | No after visual-system approval. |
| 2.6 | Centralize motion lifecycle and reduced-motion behaviour. | `styles.css`, `application.js` | One motion preference controls loader, entrance, parallax, object responses, dialog transitions, and typewriter behaviour; `prefers-reduced-motion: reduce` produces immediate, non-spatial state changes; motion pauses on `visibilitychange`; no essential information is animation-only. | 2.1–2.5. | No. | Partly. | No; validate with accessibility testing. |

### Phase 2 review gate

Review a capture of all five object reactions at 1440 × 1000 plus the reduced-motion version. Reject any response that reads as a novelty effect, obscures the object, or adds continuous CPU work.

## Phase 3 — Dialog and page-transition quality

Phase goal: create spatial continuity between analogue objects and modern content surfaces while keeping one static document and the existing accessible dialog model.

| ID | Task | Exact files affected | Acceptance criteria | Dependencies | Artwork required | Can complete now? | User review required |
|---|---|---|---|---|---|---|---|
| 3.1 | Formalize a single application-state model and optional hash deep links. | `index.html`, `application.js` | `#letter`, `#cv`, `#projects`, and `#contact` open the matching destination; direct buttons still require one action; browser Back closes or returns between destinations predictably; initial deep links focus the opened heading; invalid hashes leave the scene usable; no redirect or router is added. | 1.2, 1.5. | No. | Yes. | Yes — approve whether shareable hashes are desirable before implementation. |
| 3.2 | Animate destination entry from the activating object's bounds. | `styles.css`, `application.js` | Trigger geometry is measured once on activation; CSS custom properties provide the transform origin; backdrop and panel form one 260–420 ms sequence; keyboard or direct-index activation has a stable fallback origin; resize/cancellation cannot strand the UI; reduced motion opens immediately. | 2.3, 3.1. | No. | Partly. | Yes — approve one Letter prototype before applying the pattern to all destinations. |
| 3.3 | Implement a real closing phase and interruption-safe focus return. | `styles.css`, `application.js` | `.is-closing` is used; Escape, close button, backdrop, and Back trigger the same exit path; close animation completes before hiding; repeated open/close input cannot desynchronize state; focus returns to the invoking control if it still exists; background scroll and inertness are restored exactly once. | 3.1, 3.2. | No. | Partly. | No; behaviour is acceptance-test driven. |
| 3.4 | Give each destination a related but distinct content surface. | `index.html`, `styles.css` | Letter resembles typed correspondence; CV resembles a personnel record; Projects resembles a dossier/index; Contact resembles a direct-line console. All share the same header/close/focus patterns, text contrast, spacing tokens, and maintainable base classes; identity comes from layout and small details, not four unrelated components. | 1.6, 1.7, 3.2; final content from Phase 4 for fitting. | No. | Partly. | Yes — approve all four still states before detail motion. |
| 3.5 | Add restrained within-destination transitions. | `styles.css`, `application.js` | Project detail expansion, Letter-to-Contact handoff, and dialog content changes use short opacity/position changes under 240 ms; scroll position is deliberate; expanded content is exposed semantically; no carousel dependency or page framework is introduced. | 3.3, 3.4, 4.1, 4.3. | No. | No. | Yes for project-detail behaviour. |
| 3.6 | Preserve robust focus, scroll, and viewport behaviour throughout transitions. | `styles.css`, `application.js` | Existing focus containment remains valid; background content is not reachable while a dialog is modal; browser zoom to 200% does not hide the close control; dialogs survive dynamic mobile viewport changes; focus never lands on a hidden/clipped element; no transition blocks form entry or text selection. | 3.2–3.5. | No. | No. | No; confirm during Phase 6 QA. |

### Phase 3 review gate

Approve complete open/close recordings for Letter and Projects, including direct-index activation, object activation, Back, Escape, reduced motion, and a rapid-interruption test.

## Phase 4 — Portfolio, CV, letter, contact, and audio

Phase goal: replace every placeholder and misleading control with real hiring evidence and a functioning contact path.

| ID | Task | Exact files affected | Acceptance criteria | Dependencies | Artwork required | Can complete now? | User review required |
|---|---|---|---|---|---|---|---|
| 4.1 | Finalize the motivation letter and its handoff to Contact. | `index.html`, `application.js` | No placeholder text remains; the letter states role motivation, Webflow/design-system value, collaboration style, and one or two evidence points in roughly 250–400 words; the primary CTA opens Contact and pre-fills a useful subject; typewriter enhancement never delays reading and resolves immediately under reduced motion. | User-supplied facts and approved tone; 3.4. | No. | No. | Yes — user must approve every factual claim and the final voice. |
| 4.2 | Publish a concise HTML CV and real downloadable PDF. | `index.html`, `assets/documents/risto-cv-v1.pdf`, `asset-list.md` | All profile, experience, Webflow, frontend, tools, education, language, and contact placeholders are replaced; dates and claims match the approved PDF; `DOWNLOAD CV` is a working link with filename/size context; the PDF is accessible, current, and opens without a 404. | User-approved CV data and PDF. | Yes — final document. | No. | Yes — factual and privacy review required. |
| 4.3 | Turn Selected Work into an evidence-led portfolio dossier. | `index.html`, `styles.css`, `application.js`, `assets/images/projects/project-01-v1.webp`, `assets/images/projects/project-02-v1.webp`, `assets/images/projects/project-03-v1.webp`, `asset-list.md` | At least three real projects show context, role, constraints, process, relevant Webflow/frontend work, outcome, and a truthful link or explicit confidentiality note; all `example.com` links and placeholder metrics are gone; thumbnails are original/licensed, descriptive, responsive, and do not disclose client-confidential material; project detail works by keyboard and touch. | Project facts, links, permissions, and approved imagery; 3.4–3.5. | Yes. | No. | Yes — approve selection, claims, links, and disclosure level. |
| 4.4 | Replace contact placeholders with real, privacy-reviewed details. | `index.html` | Name, email, professional profile, location level, availability, and response expectation are truthful; email and profile are valid links; only information the applicant is comfortable publishing is included; Contact remains reachable in one action. | User-supplied contact and availability details. | No. | No. | Yes — privacy approval required. |
| 4.5 | Configure the static contact markup for Netlify Forms. | `index.html` | Form has a stable lowercase name, `method="POST"`, `data-netlify="true"`, matching hidden `form-name`, and `netlify-honeypot="bot-field"`; the honeypot is accessibly hidden; every submitted field name exists in static HTML; required labels, autocomplete values, and a short privacy/context note are present; no function, environment variable, or third-party endpoint is added. | 4.4; later enabling of Netlify form detection and a new deploy in 6.8. | No. | Yes for code; live registration cannot be completed now. | Yes — approve collected fields and privacy text. |
| 4.6 | Add resilient vanilla-JavaScript form submission states. | `application.js`, `styles.css`, `index.html` | Submit sends `application/x-www-form-urlencoded` data to `/`, never JSON; button disables only while pending; success and error states are announced; focus moves to useful feedback; repeat submission is possible after an error; a direct email fallback remains visible; no optimistic success is shown before a successful response. | 4.5. | No. | Partly — code can be written; end-to-end validation requires 6.8. | No after form-copy approval. |
| 4.7 | Make an explicit ship/remove decision for sound. | `index.html`, `styles.css`, `application.js`, `README.md`; if retained: `assets/audio/ambience-v1.mp3`, `assets/audio/radio-static-v1.mp3`, `assets/audio/telephone-ring-v1.mp3`, `asset-list.md` | **Retain path:** all sources are licensed and documented, control defaults off, first playback follows a user gesture, `preload="none"` remains, controls reflect actual playback capability, visibility safeguards remain, and total audio is outside the initial transfer. **Remove path:** all sound controls, empty audio elements, dead styles, and dead JavaScript are removed so the UI makes no false promise. | User decision and licensed audio if retained. | Conditional — yes only for the retain path. | Partly; removal is possible now, retention is not. | Yes — explicit decision required. |
| 4.8 | Correct the About/Info disclosure and asset credits. | `index.html`, `README.md`, `asset-list.md` | The Info destination accurately says the delivered site is plain HTML/CSS/JavaScript; it does not claim the live page is managed in Webflow if that is untrue; it briefly explains the accessible lightweight approach; every non-original asset has a source/licence record; Growon is described only as an interaction reference. | Final implementation and asset inventory. | No. | No. | Yes — approve wording about process and authorship. |

### Phase 4 review gate

Nothing may be called production-ready while any placeholder, disabled CV, example link, unregistered form, or false sound state remains. User signs off on all personal data, claims, links, downloadable documents, project media, and the sound decision.

## Phase 5 — Mobile art direction

Phase goal: create a deliberate small-screen composition rather than cropping the desktop scene and hiding labels.

| ID | Task | Exact files affected | Acceptance criteria | Dependencies | Artwork required | Can complete now? | User review required |
|---|---|---|---|---|---|---|---|
| 5.1 | Approve and export the mobile-specific desk composition. | `assets/images/scene/desk-v1-mobile-780.avif`, `assets/images/scene/desk-v1-mobile-780.webp`, `asset-list.md` | At 390 × 844 the copy zone and the four core objects remain legible; crop does not depend on desktop coordinates; key object silhouettes are not cut by browser chrome/safe areas; export is sharp at 2× density and within the Phase 6 budget; art is original/licensed. | 1.3 and mobile art-direction decision. | Yes. | No. | Yes — required mobile-art gate. |
| 5.2 | Recompose the scene for phone and tablet breakpoints. | `index.html`, `styles.css` | Mobile `<picture>` source is used; intro, scene, and controls form a deliberate vertical composition; 390 × 844, 360 × 800, 412 × 915, 768 × 1024, and 1024 × 768 have no critical overlap or horizontal scrolling; safe-area insets are respected. | 5.1, 1.2. | Yes. | No. | Yes — approve phone and tablet stills. |
| 5.3 | Add a persistent mobile four-action dock/index. | `index.html`, `styles.css`, `application.js` | Motivation, CV, Projects, and Contact names are visible without memorizing numbers; every target is at least 44 × 44 CSS px; each opens in one tap; object markers remain optional enhancements; dock does not obscure dialog controls, form fields, or OS safe areas; keyboard order matches visual order. | 1.2, 5.2, 3.1. | No. | Partly. | Yes — approve compact versus bottom-sheet presentation. |
| 5.4 | Adapt destinations into mobile-first sheets/full-screen records. | `styles.css`, `application.js` | Close control and title remain visible; long CV/Letter content scrolls inside one clear region; Contact fields are single-column and not hidden by the virtual keyboard; Projects remain scannable; opening/closing does not jump the underlying scene; 200% zoom remains operable. | 3.3–3.6, final Phase 4 content. | No. | No. | Yes — approve density and reading order. |
| 5.5 | Replace hover-only cues with touch-safe feedback. | `styles.css`, `application.js` | Coarse-pointer devices have no hover-dependent instruction; touch activation gives immediate pressed feedback before transition; parallax is off; object effects are shorter and do not delay opening; accidental double taps do not open duplicate states. | 2.3–2.6, 5.3. | No. | No. | No after physical-device QA. |
| 5.6 | Handle landscape and short-height fallbacks. | `styles.css`, `application.js` | At 844 × 390 and other short heights, the four-action index remains reachable, scene copy contracts or relocates, dialogs retain a close path, and the form remains usable; no device-orientation JavaScript is required unless CSS media queries prove insufficient. | 5.2–5.5. | No. | No. | No; test results are sufficient. |

### Phase 5 review gate

Approve a real-device recording at 390 × 844 showing initial scene, all four one-tap destinations, close/back behaviour, form keyboard behaviour, and reduced motion. A desktop crop shown on a phone is not sufficient approval.

## Phase 6 — Accessibility, performance, testing, and deployment

Phase goal: preserve the site's current technical strengths, prove the final experience across input modes, and release through a reviewed Netlify preview before production.

| ID | Task | Exact files affected | Acceptance criteria | Dependencies | Artwork required | Can complete now? | User review required |
|---|---|---|---|---|---|---|---|
| 6.1 | Complete the semantic and assistive-technology pass. | `index.html`, `styles.css`, `application.js` | Landmarks/headings remain ordered; four core actions have visible text and accessible names; dialog names, modal state, focus containment/return, Escape, and Back work; status messages announce without stealing focus unnecessarily; all controls meet 44 px targets and visible-focus requirements; decorative art is hidden; automated accessibility remains 100 while manual keyboard and screen-reader checks pass. | Phases 1–5. | No. | No. | No; provide the test record for review. |
| 6.2 | Optimize and enforce a lightweight media/performance budget. | `index.html`, `styles.css`, `application.js`, all files under `assets/images/`, optional `assets/audio/`, `asset-list.md` | Initial transfer is at most 1 MiB on the 390 px and 1440 px test paths; initial JavaScript is at most 30 KiB uncompressed; initial CSS is at most 45 KiB uncompressed; no initial audio request occurs; LCP is under 2.5 s, CLS under 0.05, TBT under 100 ms in the agreed mobile Lighthouse profile; no animation creates a long-running idle task; image dimensions and responsive source selection are verified. | Final art/content and 2.1–2.6. | Yes for optimized exports. | No. | No unless meeting budget requires visible quality reduction. |
| 6.3 | Add missing favicon and sharing metadata. | `index.html`, `assets/icons/favicon-v1.svg`, `assets/icons/share-card-v1.webp`, `asset-list.md` | `/favicon.ico` is no longer requested as a 404 because an explicit icon is declared; title, description, canonical production URL, Open Graph fields, and social image are accurate; share image contains only approved/original visual material and works at common preview sizes. | Final scene/copy and production URL confirmation. | Yes. | No. | Yes — approve public preview copy and image. |
| 6.4 | Keep Netlify configuration minimal and add only safe static headers. | `netlify.toml` | `[build] publish = "."` remains; there is no build command, framework setting, redirect, function, edge function, plugin, or environment variable; security headers are limited to tested values such as `X-Content-Type-Options`, `Referrer-Policy`, and an appropriate `Permissions-Policy`; one-year browser `immutable` caching is applied only to manually versioned `/assets/*` filenames; `index.html`, `styles.css`, and `application.js` continue to revalidate; TOML parses successfully. | Final asset naming; 6.2. | No. | Partly. | No, unless a restrictive Content Security Policy is proposed separately. |
| 6.5 | Remove stale implementation ambiguity and document the final maintenance model. | `README.md`, `asset-list.md`, `custom.css` (delete only after confirming it is unused) | README states that the deployed application is plain HTML/CSS/JavaScript; lists direct local preview and Netlify validation commands; documents asset replacement, form registration, audio choice, performance budgets, and release steps; `custom.css` is either removed as confirmed unused or explicitly identified as non-production reference; no instruction claims a build system exists. | Final implementation. | No. | Partly. | Yes before deleting the unused legacy stylesheet. |
| 6.6 | Run local syntax, configuration, and link validation. | None; read-only validation of `index.html`, `styles.css`, `application.js`, `netlify.toml`, `README.md`, and local assets | `node --check application.js` passes; `netlify build --offline` resolves `publish = "."` with no build command and no framework; HTML parses without duplicate IDs or invalid nested controls; every local `src`, `srcset`, `href`, download, project URL, and form field reference resolves; browser console has no errors. | 4.1–4.8, 6.4–6.5. | No. | No. | No; report exact command results. |
| 6.7 | Execute the cross-browser, input, and accessibility matrix locally. | None; read-only browser testing | Test Chrome, Edge, Firefox, and Safari where available; widths 1440 × 1000, 1024 × 768, 390 × 844 plus Phase 5 breakpoints; test mouse, touch, keyboard-only, reduced motion, high contrast/forced colors, 200% zoom, image failure, offline-after-load, rapid open/close, Back, and visibility changes; all four recruiter paths pass with one clear action. | 6.1, 6.6. | No. | No. | Yes only for unavoidable platform-specific visual differences. |
| 6.8 | Enable Netlify form detection and register the form on a new preview deploy. | None locally; Netlify project Forms setting and a future deploy only | User authorizes the setting change; Forms detection is enabled before the deploy; a subsequent preview registers exactly one form with the intended name and fields; a marked test submission appears in the verified submissions list; spam/honeypot behaviour and direct-email fallback are checked. Enabling detection alone is not treated as complete because Netlify scans forms only on future deploys. | 4.5–4.6, user authorization, 6.9 preview. | No. | No. | Yes — this changes a Netlify setting and sends test data. |
| 6.9 | Create a public-by-link Netlify draft preview from the project root. | None; deployment action only, using the completed root files | Only after explicit authorization, run the documented preview operation against the already linked site, using the project root as publish directory; no production flag is used; the returned preview URL and deploy log are recorded; the preview contains no confidential material because preview URLs are public to anyone with the link; failure is reported verbatim and no API workaround is attempted. | 6.6–6.7; Netlify CLI authentication if the actual operation reports it is missing. | No. | No. | Yes — explicit deploy authorization is required. |
| 6.10 | Repeat performance, accessibility, form, cache, and smoke tests on the preview. | None; read-only testing of the future preview | Lighthouse meets 6.1–6.2 targets; all requested rendered states pass at 1440 × 1000, 1024 × 768, and 390 × 844; real pointer/touch reaches all four paths; one marked form submission is recorded; versioned asset responses show the intended `Cache-Control`; Netlify `Cache-Status` is inspected on the deployed URL because local development cannot emulate CDN caching; favicon, social metadata, downloads, external links, audio decision, and 404 behaviour pass. | 6.8–6.9. | No. | No. | Yes — preview sign-off is the production gate. |
| 6.11 | Release to production and perform a post-release smoke test. | None; production deployment action only | Only after written user approval of the exact preview, publish the same reviewed root artifact to `https://sunny-pithivier-d05240.netlify.app/`; record deploy ID/time; verify the four direct actions, contact, CV, projects, console, headers, and responsive scene on production; if deployment fails, the prior successful production remains live and the exact error/log URL is reported rather than bypassed. | Successful 6.10 and explicit production authorization. | No. | No. | Yes — explicit production approval is mandatory. |

## Dependency path and review gates

```text
Content facts ───────────────┐
Final licensed scene art ──> Phase 1 foundation ─> Phase 2 motion ─┐
                                                                ├─> Phase 3 transitions
CV / project / contact data ─────────────────────────────────────┘          │
                                                                            v
Licensed audio or remove decision ───────────────────────────────> Phase 4 content
                                                                            │
Mobile scene export <────────────────────────────────────────────────────────┘
        │
        v
Phase 5 mobile art direction ─> Phase 6 QA ─> Draft preview ─> User approval ─> Production
```

Required user gates:

1. **Art gate:** desktop/mobile scene, licensing, and one object overlay.
2. **Interaction gate:** entrance pacing, hover reactions, parallax amplitude, and Letter transition.
3. **Content gate:** letter, CV, project claims/media/links, contact privacy, and audio retain/remove choice.
4. **Mobile gate:** phone composition, four-action dock, and destination density.
5. **Release gate:** exact draft preview, then separate explicit production approval.

## Definition of done

The implementation is complete only when:

- Motivation letter, CV, Projects, and Contact are each reachable in one visible click, tap, or keyboard action at all target sizes.
- No placeholder, example link, disabled deliverable, silent-but-enabled sound state, external temporary scene image, or pointer obstruction remains.
- Scene, objects, transitions, and content feel like one original analogue/modern system while using no Growon-owned material.
- The experience works without animation, audio, hover, or a precision pointer.
- The final site stays within the stated performance budgets and remains plain HTML, CSS, and vanilla JavaScript with no build step.
- Netlify configuration continues to publish the root and introduces no redirects, functions, framework configuration, environment variables, or unnecessary service dependencies.
- A user-approved draft preview passes functional, accessibility, performance, form, and cache checks before any production deploy.

## Suggested execution order

Start with 1.1 and 1.2 while final artwork and content are being prepared. Use one approved object as the Phase 2 prototype, complete the shared transition system before styling all four destinations, then finish real application content before investing in secondary audio polish. Mobile composition begins as soon as the final art direction is approved rather than after desktop is fully finished. Deployment remains the final, separately authorized action.
