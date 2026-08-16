# Phase 1 asset manifest

Status: final scene assets are missing.  
Reviewed: 2026-07-26

## What is currently available

The project has no local image assets. `index.html` currently references one externally hosted composite scene image and its responsive variants. That composite contains the desk, chair, plant, Iskra-style lamp and telephone, typewriter, papers, dossier, and radio in one flattened image.

Because no isolated object layers or licensed local master files are available, Phase 1 uses the composite only as a temporary base. CSS supplies restrained static lighting and depth. It does not claim that individual objects are independently rendered or final.

Before production, every asset below must be original, commissioned for this application, public-domain, or licensed for portfolio use. Do not use Growon's assets, layout, object models, textures, fonts, or scene files.

## Shared art direction

- Camera: elevated three-quarter view, approximately 28–35° down toward the desk.
- Perspective: consistent lens and vanishing points across the base scene and every isolated object.
- Key light: warm Iskra desk lamp from the upper-right, falling diagonally toward the centre-left of the desk.
- Fill light: cool blue ambient room light from the upper-left/front.
- Shadows: soft contact shadows beneath objects; longer, lower-contrast shadows toward the lower-left.
- Palette: tobacco brown wood, aged cream paper/plastic, black metal/leather, muted Yugoslav red/olive, and cool blue room ambience.
- Composition: leave a calm upper interface band for the modern heading and controls. Do not reproduce Growon's object positions or camera layout.
- Export: provide a lossless working master plus optimized AVIF/WebP delivery files. Do not bake UI labels into artwork.

## Missing final images

| Exact target file | Recommended dimensions | Transparent background | Perspective and placement | Lighting direction | Desktop use | Mobile use | Hover-state artwork needed |
|---|---:|---|---|---|---|---|---|
| `assets/images/scene/desk-v1-desktop-1600.avif` | 1600 × 1111 px | No | Elevated three-quarter master; full desk, chair, plant, lamp and all five action objects visible; clear upper UI band. | Warm upper-right lamp key; cool upper-left fill. | Primary desktop delivery image. | No. | No. |
| `assets/images/scene/desk-v1-desktop-1600.webp` | 1600 × 1111 px | No | Exact composition match to the AVIF file. | Exact lighting match to the AVIF file. | WebP fallback. | No. | No. |
| `assets/images/scene/desk-v1-desktop-1024.avif` | 1024 × 711 px | No | Same camera and crop logic; preserve every target at 1024 × 768. | Same key/fill balance. | Tablet/smaller desktop source. | Landscape tablet only. | No. |
| `assets/images/scene/desk-v1-desktop-1024.webp` | 1024 × 711 px | No | Exact composition match to the 1024 AVIF file. | Exact lighting match to the AVIF file. | WebP fallback. | Landscape tablet only. | No. |
| `assets/images/scene/desk-v1-mobile-780.avif` | 780 × 1688 px | No | Purpose-built portrait composition, not a crop: typewriter lower-left, CV centre, dossier lower-right, telephone upper-right, radio upper-middle, lamp source at upper-right; reserve top 18–22% for interface. | Warm upper-right key, with a narrower desk pool and cool lower-room falloff. | No. | Primary 2× mobile image for 390 × 844. | No. |
| `assets/images/scene/desk-v1-mobile-780.webp` | 780 × 1688 px | No | Exact composition match to the mobile AVIF file. | Exact lighting match to the mobile AVIF file. | No. | WebP fallback. | No. |
| `assets/images/scene/object-v1-typewriter.webp` | 900 × 650 px | Yes | Tightly cropped typewriter, including paper carriage and contact shadow; same elevated view as desktop base. | Warm rim from upper-right, cool fill on front-left keys. | Static integration and future paper/key response. | Re-export/reposition only if it aligns with the portrait scene. | Yes — one alternate with paper raised 6–10 px; keys need not be individually animated. |
| `assets/images/scene/object-v1-cv.webp` | 560 × 420 px | Yes | Tightly cropped CV sheet(s), desk-plane perspective, readable silhouette rather than readable baked text. | Warm upper-right edge light; soft lower-left paper shadow. | Static paper lift separation. | Yes, if the same crop aligns with the mobile render. | Yes — one alternate with the leading edge lifted slightly. |
| `assets/images/scene/object-v1-dossier.webp` | 760 × 560 px | Yes | Closed red/brown project folder, tightly cropped, aligned to the desk perspective; no proprietary marks. | Warm upper-right highlight on cover; contact shadow lower-left. | Static dossier separation. | Yes, if aligned with portrait composition. | Yes — one alternate shifted/opened enough to reveal a neutral evidence sheet. |
| `assets/images/scene/object-v1-telephone.webp` | 640 × 520 px | Yes | Iskra telephone and visible cord, tightly cropped; handset and dial remain legible. | Warm lamp highlight from upper-right; cool shadow under the body. | Static telephone emphasis. | Prefer a dedicated aligned mobile crop if the object angle changes. | Optional — only a subtle dial/highlight alternate, not a ringing animation sequence. |
| `assets/images/scene/object-v1-radio.webp` | 780 × 560 px | Yes | Period Iskra radio or approved gramophone, front face readable, tightly cropped, same camera view. | Warm edge from upper-right; low cool fill on face. | Static middle-ground separation. | Prefer a dedicated aligned mobile crop if reframed. | Yes — one alternate with a restrained dial/window glow; no copied broadcast graphics. |
| `assets/images/scene/object-v1-lamp-glow.webp` | 900 × 900 px | Yes | Soft isolated shade glow and light spill only; no opaque scene pixels; aligned around the approved Iskra lamp. | The lamp is the source: brightest at shade, falling diagonally centre-left. | Optional enhancement over the CSS halo/pool. | A separate portrait-aligned export is preferred if used. | No — Phase 1 needs a stable lighting hierarchy, not lamp animation. |

## Delivery checks

1. Supply licence/source/creator and modification permission for every file in `asset-list.md`.
2. Confirm overlays against the exact base render at 1440 × 1000 and 1024 × 768 before optimizing.
3. Confirm the portrait composition independently at 390 × 844.
4. Keep each tightly cropped transparent overlay below 80 KiB where visual quality permits; keep all initially requested overlays below 250 KiB combined.
5. Reject an overlay if haloing, mismatched perspective, or inconsistent shadows make it look pasted on. The CSS-only fallback is preferable to dishonest compositing.
6. Do not add hover-state artwork until one representative object has been approved in a later interaction phase.
