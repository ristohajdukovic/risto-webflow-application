# Growon comparison audit

Audit date: 2026-07-26  
Current project: `C:\Users\User\risto-webflow-application`  
Current production site: <https://sunny-pithivier-d05240.netlify.app/>  
Functional reference: <https://growon.kr/>

## Scope and method

This is a read-only product, interaction, visual, accessibility, and performance audit. No website source file, Netlify setting, or deployment was changed. `AUDIT-GROWON-COMPARISON.md` is the only project file created by the audit.

The comparison used:

- Full inspection of `index.html`, `styles.css`, `application.js`, `netlify.toml`, and `README.md`.
- Read-only Netlify MCP calls for the project, current deploy, and forms state.
- Real Chrome rendering at 1440 × 1000, 1024 × 768, and 390 × 844.
- Automated pointer, keyboard, dialog, menu, sound-toggle, and responsive-state checks.
- Lighthouse desktop/mobile performance and accessibility runs.
- Live response-header and local-to-production file-integrity checks.

Growon was treated strictly as an experiential reference. Its proprietary source code, images, 3D assets, audio, copy, fonts, and illustrations were not downloaded or reused. Browser-loaded material was observed only to evaluate the rendered experience.

Temporary capture evidence was kept outside the project at:

```text
C:\Users\User\AppData\Local\Temp\risto-growon-audit-20260726\captures
```

## Executive assessment

The current project has a strong, relevant concept for a Webflow Designer application: one staged desk scene, object-linked application sections, restrained color, semantic HTML, native controls, accessible dialogs, responsive layouts, and very good baseline performance. It already demonstrates more frontend discipline than a conventional portfolio page.

The main gap is not technical complexity. It is completion and experiential cohesion. Growon makes its scene feel like one authored world: objects react, camera motion confirms intent, content destinations inherit the physical metaphor, and mobile is composed rather than merely cropped. The current project uses a convincing still image, but large permanent hotspot rectangles, a competing hero headline, generic modal treatment, empty audio elements, and extensive placeholder content make the experience read as a prototype.

The best direction is not to reproduce Growon's WebGL weight or visual assets. Preserve the current site's lightweight static architecture and add a smaller number of deliberate, high-signal interactions: unobtrusive object discovery, layered 2.5D motion or carefully masked scene effects, object-to-content transitions, and finished application content.

## Verified current implementation

### Local and production parity

The deployed `index.html`, `styles.css`, and `application.js` are byte-for-byte identical to the local versions. The local `netlify.toml` contains only:

```toml
[build]
  publish = "."
```

The Netlify MCP reports:

- Site ID: `f7c3d6ed-6f23-4e77-a267-87e98b9cd99f`
- Current deploy: `6a65fc6f88a6e5d6e69cbb64`
- Context/state: production / ready
- Deploy type: manual drop
- Deploy time: 2 seconds
- Functions and Edge Functions: none
- Redirect and header rules in the current deploy: none
- Netlify Forms: not enabled
- Registered forms: zero
- Lighthouse plugin result on the deploy: none

The local `netlify.toml` was created after that production deployment and was not deployed during this audit.

### Current interaction model

- A loader waits for the remote scene image, with an 1.8-second fallback.
- Five native-button hotspots open motivation, CV, portfolio, contact, or sound states.
- Dialogs support initial focus, focus containment, Escape/backdrop/close-button dismissal, and focus return.
- The motivation letter has a one-time typewriter line and a transition into Contact with subject prefilling.
- Motion is disabled under `prefers-reduced-motion`.
- Sound defaults off, is synchronized across two controls, and is stored for the session.
- The three audio elements have no sources, so the visible sound state currently produces no audio.
- The contact form has an empty action, is not intercepted by JavaScript, and is not configured for Netlify Forms.

### Important interaction defects found during capture

1. At 1024 × 768, `.app-intro` overlaps and intercepts the motivation-letter hotspot. The hotspot exists visually and in the tab order, but its center cannot be activated by pointer.
2. At 390 × 844, `.app-intro` intercepts the portfolio and contact hotspots. Their audit screenshots required programmatic activation solely to render the intended dialog state.
3. The underlying cause is stacking: `.app-intro` is above `.app-hotspots` and retains pointer events where the two overlap.
4. Desktop hotspot hover changes only border/background values. Against the already-visible dashed regions, the change is too subtle to feel like an object response.
5. Dialogs animate in, but closing is immediate. The JavaScript removes the open state without using a closing phase, despite an unused `is-closing` reference.

## Rendered-state inventory

### Current project

- Loading and initial scenes at all three requested viewports.
- Motivation letter, CV, portfolio, contact, and sound-on states at all three viewports.
- Desktop hotspot hover.
- Mobile scene and all four mobile dialogs.
- Natural pointer activation was preserved in captures except for the explicitly blocked states described above.

### Growon

- Loading and settled signature scenes at all three requested viewports.
- Desktop and mobile menu states.
- Desktop About, Work, and Contact destinations, including transition frames.
- Mobile Contact experience.
- Monitor hover: the monitor changes from black to a static/noise image.
- Monitor click: the camera moves toward the desk before transitioning to Work.
- Desktop and mobile sound toggles.
- Growon's rendered scene uses canvas/WebGL; the browser exposed only sound and menu as keyboard-focusable controls in the initial state. The menu provides keyboard-accessible top-level alternatives.

## Performance evidence

Lighthouse results are lab measurements, not field data. Growon's runs emitted a warning that the page loaded too slowly to finish within the normal limit, so its extreme blocking and LCP numbers should be treated directionally. The large payload and sustained main-thread cost are still unambiguous.

| Site / profile | Performance | Accessibility | FCP | LCP | TBT | Transfer weight | Observed loader release |
|---|---:|---:|---:|---:|---:|---:|---:|
| Current / desktop | 100 | 100 | 0.2 s | 0.2 s | 0 ms | 528 KiB | 1.48 s |
| Current / mobile | 100 | 100 | 0.9 s | 0.9 s | 0 ms | 294 KiB | 1.16 s |
| Growon / desktop | 53 | 100 | 0.3 s | 1.8 s | 35,650 ms | 21,162 KiB | 4.28 s |
| Growon / mobile | 27 | 100 | 4.1 s | 114.5 s* | 162,590 ms* | 20,539 KiB | 5.23 s |

`*` Slow-run warning; useful as evidence of severe WebGL/main-thread pressure, not as a stable field estimate.

Additional current-site findings:

- The responsive scene PNG accounts for almost the entire transfer: about 526 KiB on desktop and 286 KiB on Lighthouse mobile.
- That image is hosted on an external Webflow/AWS origin, creating an avoidable third-party dependency.
- The current root, CSS, and JavaScript use `max-age=0, must-revalidate`; filenames are not fingerprinted.
- `/favicon.ico` returns 404.
- The current architecture has no meaningful JavaScript boot cost and no desktop long tasks.

The performance lesson is to borrow Growon's pacing and feedback, not its payload. A full 20+ MiB real-time scene is unnecessary for this application.

## Accessibility assessment

Both sites received 100 in automated Lighthouse accessibility checks, but manual interaction reveals gaps that automation does not capture.

Current strengths:

- Semantic landmarks, heading structure, native buttons, descriptive labels, skip link, visible focus styling, and an informative scene `alt`.
- Dialog naming, modal semantics, focus containment, Escape dismissal, and focus return.
- Minimum 44 px control sizes and a reduced-motion branch.
- The main scene functions remain available by keyboard even where pointer stacking fails.

Current gaps:

- Pointer obstruction at tablet/mobile is a functional accessibility failure for mouse and touch users.
- Mobile hotspots become numbered circles with their visible names clipped, increasing interpretation cost.
- The sound control announces a valid on/off state even though no sound source exists.
- Placeholder project links lead to `example.com`, the CV download is disabled, and contact details are not real.
- The form has no functioning destination or privacy/context note.

Growon observations:

- Sound and menu controls have accessible names and visible focus treatment; menu destinations are keyboard reachable.
- Canvas objects are not in the initial keyboard tab order and use no browser-visible semantic controls.
- The menu is therefore an important accessible fallback for About, Work, and Contact, while purely playful object reactions remain pointer-dependent.
- Its mobile contact flow is visually coherent, but the long single-column form requires substantial scrolling.

## Gap table

Priority definitions: **P0** blocks credibility or core function; **P1** materially improves the application experience; **P2** is polish or optimization.

| Area | Current implementation | Growon behaviour | Gap | Recommended change | Priority | Effort | Final artwork required |
|---|---|---|---|---|---|---|---|
| 1. First impression | Strong desk photograph, but a very large headline and five permanent outlined regions make the screen feel like an annotated prototype. | Opens into a sparse, cinematic scene with restrained copy and almost no instructional chrome. | The concept is good, but the initial hierarchy exposes the interaction scaffolding instead of creating intrigue. | Reduce the intro footprint, remove permanent large boxes, and reveal interaction cues progressively after the scene settles. | P1 | Medium | Partly — final scene treatment and object masks may be needed. |
| 2. Loading sequence | Clear case-file label and progress line; releases in roughly 1.2–1.5 seconds. The reveal is mostly a fade. | Uses a textured atmospheric loader, slower scene assembly, and a paced transition into the final world. | Current is faster but less authored; Growon is more theatrical but materially slower. | Keep the fast loader. Add two or three lightweight staged cues—copy, scene, then controls—without delaying readiness. | P1 | Small | No. |
| 3. Signature-scene composition | Static full-bleed image with the headline occupying the left third and interaction rectangles over objects. | Live 3D scene is centered with strong negative space, separated silhouettes, and responsive camera framing. | Current copy and hotspots compete with the scene's focal objects. | Recompose copy around clear negative space and use object-anchored markers that do not cover the objects. | P1 | Medium | Yes, if the existing source cannot support clean masks/crops. |
| 4. Depth and lighting | The photograph has convincing baked shadows and depth, plus a dark gradient and noise layer. It does not react. | Real-time camera, object movement, material highlights, and lighting/shadow changes reinforce physicality. | Current depth is visual only; interaction does not alter the scene. | Add subtle pointer parallax, localized light/glow changes, or masked object transforms. Avoid full WebGL unless a measured prototype proves worthwhile. | P1 | Large | Yes for clean depth layers or masks. |
| 5. Object clarity | Targets are explicit, but their rectangles obscure the typewriter, CV, telephone, radio, and portfolio area. | Objects are visually isolated and readable without labels; their function is revealed through response. | Current explains too much while still making object-to-action mapping visually noisy. | Use small anchored indices or focus rings; add short labels only on focus/hover. Replace placeholder portfolio imagery. | P0 | Medium | Yes for portfolio thumbnails; possibly for scene masks. |
| 6. Hotspot discovery | Always-visible numbered labels provide certainty. Tablet/mobile overlap makes some pointer targets unusable. | Discovery is exploratory; the separate menu provides a reliable route fallback. | Current has stronger explicit discoverability but weaker spatial polish and actual pointer reliability. | Fix stacking first. Then combine subtle idle markers with a persistent compact application index/menu. | P0 | Medium | No. |
| 7. Hover feedback | Border and translucent background change slightly; the object itself remains static. | Hovering the monitor turns on visual static; other scene responses include camera/object motion. | Current feedback confirms a box, not the represented object. | Tie each target to one object-specific visual response: paper lift, radio dial glow, phone pulse, folder edge shift, or typewriter key movement. | P1 | Large | Partly — depends on whether layered scene assets are available. |
| 8. Cursor feedback | Standard pointer cursor on native buttons; no contextual cursor or tooltip. | Canvas retained the browser `auto` cursor in testing; menu buttons provide animated fill feedback. | Neither experience relies on a strong custom cursor, but current lacks a compact label that follows ambiguous object targets. | Keep the native cursor for accessibility. Add a small object label or status chip near the pointer/focus target instead of a novelty cursor. | P2 | Small | No. |
| 9. Scene motion | No continuous scene motion; only loader, dialog, and typewriter motion. | Camera easing, parallax, and object reactions keep the scene alive. | Current feels like a still image with HTML overlays. | Add low-amplitude, requestAnimationFrame-safe motion only after load; stop it for reduced motion, hidden tabs, and low-power/mobile contexts. | P1 | Large | Partly. |
| 10. Page transitions | All content opens as the same centered paper dialog over a blurred scene. | Object/menu actions transition into distinct About, Work, and Contact environments; monitor click visibly zooms before Work. | Current destinations lack spatial continuity with their source objects. | Use object-origin transitions: scale/translate from the clicked object's bounds into a tailored content surface. Keep URLs optional for this single application. | P1 | Large | No for transition engineering; yes for destination imagery. |
| 11. Dialog transitions | Backdrop fades and panel rises/scales in over 220 ms. Close is immediate; `is-closing` is unused. | Each destination has a bespoke transition and composition rather than one repeated modal. | Entry is competent but generic, and exit lacks continuity. | Implement an exit phase, preserve focus semantics, and give Letter/CV/Portfolio/Contact small identity-specific variations without sacrificing consistency. | P1 | Medium | No. |
| 12. Typography | Uses an `Inter`-first system stack without loading Inter, plus system monospace for documents. Clear but generic. | Uses a coherent licensed display/body pairing, very light weights, and responsive optical scaling. | Current hierarchy is legible but does not yet feel authored enough for a design-role application. | Select one licensed/local display family and one practical text family, or intentionally refine the system stack with tighter type scales and measures. Do not copy Growon's fonts. | P1 | Medium | No, but font licensing may be required. |
| 13. Information hierarchy | Dialog headers are clear, but most content is placeholder text; the homepage headline competes with hotspots. | Entry copy is sparse; destination pages have layouts specific to their content. | Placeholder volume and repeated card structures weaken credibility and scanning. | Replace all placeholders, lead with outcomes/evidence, shorten body copy, and make each destination answer a distinct hiring question. | P0 | Large | Yes for case-study evidence. |
| 14. Sound controls | Two synchronized text controls, good ARIA, default off, session preference. No audio source exists, so the state is misleading. | One icon control is semantically on after load and toggles to off; the reference did not persist the toggled value in local/session storage. | Current implementation is technically safer but currently cosmetic. | Until licensed audio exists, remove or visibly disable sound controls. If audio is added, keep default off and retain the current pause/visibility safeguards. | P0 | Small | Yes only if sound is retained; licensed audio is required. |
| 15. Music behaviour | Empty ambience/static/telephone elements; no autoplay and no audible result. | Sound is integrated with the scene and turntable metaphor. The exact mix was not scored because visual capture cannot audition audio. | Current promises ambience and telephone feedback but delivers silence. | Either ship a small, licensed, optional audio system with explicit consent or omit sound entirely. Do not make audio a completion dependency. | P1 | Medium | Yes if retained. |
| 16. Mobile art direction | Same source image is aggressively cropped; copy remains large; numbered circles hide labels. Portfolio/contact targets are pointer-obstructed. | Camera reframes and rescales the actual scene; copy and scene become a deliberate vertical composition. Menu and Contact become tailored mobile panels. | Current is responsive in dimensions but not fully recomposed in interaction hierarchy. | Fix pointer stacking, reserve a clear copy zone, use a bottom application index or sheet, and create mobile-specific object coordinates/masks from verified crops. | P0 | Large | Yes for a controlled mobile crop or alternate scene render. |
| 17. Performance | Excellent lab scores, tiny JS/CSS, no blocking work. External scene image dominates weight; favicon is missing; assets revalidate. | Richer real-time experience but about 20–21 MiB, 4–5 second observed loader, and severe lab main-thread cost. | Copying Growon's implementation weight would erase one of the current site's strongest advantages. | Set budgets: under 1 MiB initial transfer, under 100 ms desktop TBT, no long-running idle animation. Localize/optimize the scene and add a favicon. | P1 | Medium | Yes for an optimized final scene export. |
| 18. Accessibility | Lighthouse 100; strong semantics, focus handling, reduced motion, and touch sizes. Pointer overlap, hidden mobile labels, fake sound state, and placeholder destinations remain. | Lighthouse 100; accessible sound/menu fallback, but canvas objects are not keyboard-focusable. | Current has the stronger semantic object model but fails some real pointer paths. | Preserve native hotspot buttons and dialog semantics; fix stacking, add visible mobile names, test touch/keyboard on physical devices, and keep a non-scene navigation fallback. | P0 | Medium | No. |
| 19. Contact flow | Clear dialog and fields, but personal details are placeholders, form action is empty, Netlify Forms is disabled, and no forms are registered. | Dedicated, polished inquiry surface with clear entry, project qualifiers, and mobile-specific layout. | Current contact is visually present but functionally incomplete—the largest conversion failure. | Add real email/LinkedIn/location, configure the static form for Netlify Forms, add spam protection and success handling, enable detection, then test on a preview before production. | P0 | Medium | No. |
| 20. Overall professional finish | Cohesive concept and good engineering foundation, but temporary remote art, placeholder copy/cards/links, disabled CV, silent audio, and broken contact expose unfinished status. | One consistent world from loader through scene, navigation, transitions, content, and contact. | Current reads as a well-built prototype rather than a final application. | Complete evidence and contact content first, then add a restrained interaction layer. Remove any feature that cannot be finished convincingly. | P0 | Large | Yes. |

## Recommended implementation sequence

### Phase 1 — credibility and function (P0)

1. Replace every placeholder in Letter, CV, Portfolio, and Contact.
2. Add real project thumbnails, URLs, roles, outcomes, and measurable evidence.
3. Add the real CV file and enable the download.
4. Fix hotspot stacking at tablet/mobile before any new animation work.
5. Make the contact form real. For Netlify Forms, add the required static form attributes/hidden form name, enable form detection, and test a Deploy Preview before production.
6. Remove or visibly disable the sound controls until licensed sources exist.

### Phase 2 — interaction and art direction (P1)

1. Recompose the initial copy so it does not cover the scene or targets.
2. Replace large persistent hotspot rectangles with subtle anchored cues plus visible focus/hover labels.
3. Prototype one object-specific interaction first—the monitor or telephone—using a lightweight layered/masked effect.
4. Add object-origin dialog transitions and a true closing animation.
5. Create a mobile-specific interaction index and verify every target on physical touch devices.

### Phase 3 — polish and guardrails (P2)

1. Add favicon and sharing metadata.
2. Localize and optimize final scene artwork; keep responsive source variants.
3. Establish performance budgets and rerun desktop/mobile Lighthouse on a Deploy Preview.
4. Run keyboard, screen-reader, reduced-motion, high-contrast, and touch-device QA.

## Final recommendation

The current site should not become a Growon clone or a heavy 3D experience. Its strongest differentiator can be the contrast between a cinematic application concept and disciplined, accessible, fast implementation. Finish the hiring evidence, fix the interaction blockers, and add a small set of scene-native reactions. That will deliver more professional value than reproducing Growon's technical weight.

