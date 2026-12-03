# Visual Language & Motion Grammar

Distilled from a cross-video visual study of Fineas Jackson's high-retention documentary Shorts (*Riemann Hypothesis & AI*, *Tyrian Purple*, *Cubist Camouflage*, and *Pyrex Glass*).

---

## 1. Color Palette & Surface System

| Token | Hex / Value | Usage |
|---|---|---|
| **Chalkboard Charcoal** | `#2b2b29` / `#2d2d2b` | Primary matte painted canvas with impasto acrylic brushstrokes & fine chalk dust |
| **Radial Museum Stage** | `#0b0a09` → `#2a2219` | Deep warm radial-spotlight backdrop for isolated artifacts, torn stickers, Cubist slices & glowing physics diagrams |
| **Aged Parchment** | `#e3dac2` → `#cfc29e` | Full-bleed vintage scientific manuscript / blueprint background with faded ink notes |
| **Archival Cream Card** | `#f4f1e6` / `#f6f3ea` | Paper cutouts, photo frames, academic bulletins, and cardboard stand bases |
| **Ink Black** | `#171715` | Hand-drawn stick-figure linework, document headlines, and dark-mode post cards (`#111214`) |
| **Terracotta Accent** | `#de5e27` / `#f27f42` | Signature focal color: critical nodal lines, thermal/physics glows, mascot shell, neural tracers, key numeric callouts |
| **Marker Yellow** | `#f5d244` / `rgba(246,214,58,0.72)` | Burned-in caption text, translucent highlighter marker sweeps on paper, animated underlines on dark posts |

---

## 2. The 10 Reusable Visual Primitives

1. **Matte Brushed Charcoal Canvas (`chalkBg`)**
   - Hundreds of overlapping low-opacity diagonal/curved acrylic dry-brush strokes with bristle streaks, fine charcoal dust, and subtle outer vignette.
2. **Warm Dark Radial-Vignette Stage (`radialBg`)**
   - Deep dark edges focusing eye attention directly onto a glowing or isolated hero artifact in the center-upper frame.
3. **White-Bordered Stop-Motion Paper-Cutout Characters (`drawScientistCutout`, `drawOrangeMascot`)**
   - Bold black ink characters wrapped in a thick warm-white (`#f4f1e6`) paper cutout border with cast drop shadow (`rgba(0,0,0,0.52)`, blur `22px`, offset `9, 13`).
   - Posterized **9–10 fps tactile micro-wiggle** (`±1.2px`, `±1.2°`) layered on top of buttery 30fps spring easing (`easeOutBack`).
   - Distinct heads (round glasses + halo curls/beard, square glasses + curls, spiky hair, straight bangs) and optional trapezoidal **cardboard stand bases** under feet.
   - Playful blocking: peeking from behind framed portraits, pushing heavy workload cards, riding a terracotta mascot, or bowing a vertical orange string.
4. **Framed Photos & Hand-Torn Paper Stickers (`drawFramedImage`, `drawTornSticker`)**
   - Two tactile framing modes: crisp museum photo borders (`14–22px` warm off-white `#f2efe6` with subtle tilt `±1.5°`), and irregular hand-torn cream paper sticker edges (`#e7e2d4`) around isolated historical objects.
5. **Archival Documents, Yellow Highlighter & Dark-Mode Posts (`drawArchivalCard`, `drawYellowHighlight`, `drawDarkPostCard`)**
   - Horizontal tabletop pans across paper clippings or vertical layer stacking (cream academic bulletin → dark-mode social/journal post sliding over from bottom-right).
   - Translucent marker-yellow highlighter sweeps smoothly left-to-right behind key phrases/dates (`1917`, `4 years`, `effectively solved`), paired with crisp hand-drawn yellow underlines on dark cards.
6. **Sliced-Object Cubist Deconstruction (`drawSlicedObject`)**
   - Hero photo or illustration clipped along sharp diagonal geometric fracture planes that drift apart across the dark radial stage, visually illustrating deconstruction or breaking outlines.
7. **Glowing Terracotta Physics / Mechanism Cross-Sections (`drawThermalCrossSection`)**
   - Luminous burnt-orange translucent vector cross-sections with soft outer glow, dashed inner/outer state-change outlines (expansion/contraction/flow), and clean white directional force arrows.
8. **3D Clay Sphere Grid (`drawClaySphereGrid`)**
   - 3D-shaded matte charcoal & ivory clay spheres with studio top-left specular shading and clay grain.
   - Signature transition: close-up row of 7 spheres numbered `1–7` in chalk underneath → smooth zoom-out into a dense full-frame grid of 400+ spheres with luminous white highlights.
9. **Dense Silver Interference Waves + Terracotta Nodal Line (`drawContourWaveField`)**
   - 80–95 dense silver-chalk wave contours converging cleanly onto a vertical burnt-orange line studded with circular nodes.
   - Dramatic tension beat: one orange node pulls off the line, warping the surrounding silver ripples, before snapping back with a shockwave.
10. **Rising Silver Branching Filaments + 2.5D Gallery/Diorama Pans (`drawBranchingFilaments`, `drawVolumetricBeam`, `drawBowedLineFinale`)**
    - Organic ivory-silver fibrous vines growing upward from the bottom edge ignited by glowing orange neural tracers.
    - Horizontal museum-wall pans past decorative frame edges onto framed impasto oil paintings, or 2.5D cutout dioramas with diagonal volumetric sunbeams and crisp top-right year stamps (`1453`).
    - Iconic finale: vertical vibrating bowed terracotta line emitting floating orange musical/motif glyphs flanked by paper-cutout characters on cardboard bases.

---

## 3. Typography & Layout Safe Zones (`1080 × 1920`)

- **No Persistent Channel Watermark or Header Bar:** Keep full-frame museum/film cleanliness. Let color, motion, and paper-craft carry brand identity.
- **Editorial Mixed-Font Contrast:** Pair bold clean sans-serif (`700`) with **italic serif** (`Georgia` / `Playfair Display`) for emotional/philosophical emphasis (e.g., `50 YEARS` + *of failed attempts.* / `Not just reading life —` *writing it.*).
- **Micro-Annotations:** Small clean off-white labels (`26–36px`) near artifacts (`Purple wool, Timna / 3,000 yrs`, `1453`, `Cyrus Levinthal, 1969`) — brief, motivated, then gone.
- **Burned-In Captions Safe Zone:**
  - Centered at **`x = 540, y = 1445`** (well above YouTube Shorts bottom title/progress bar and clear of right-side like/comment icons).
  - Warm yellow (`#f5d244`), bold `48px` sans-serif inside a translucent dark pill (`rgba(16,16,15,0.82)`, `borderRadius = 18`).
  - **2–4 words per beat**, strictly splitting at punctuation/clause boundaries so sentences never bleed together.
- **Main Visual Focal Zone:** Keep primary cards, portraits, and diagrams inside `y = 220..1280` and `x = 90..990` so captions and platform UI never collide with focal content.
