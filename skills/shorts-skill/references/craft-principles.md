# "Steal Like an Artist" — Visual Craft Principles & Worlds

Distilled from analyzing 6 contrasting visual-essay Shorts (*Riemann Hypothesis*, *Tyrian Purple*, *Cubist Camouflage*, *Pyrex Glass*, *Hotel Pillows*, and *Moka Pot Espresso*) alongside Vox and 3Blue1Brown documentary craft.

The goal is **NEVER** to copy another creator's mascots, stick figures, or recurring templates. The goal is to master the underlying **filmmaking craft** so every video looks original, tactile, and unmistakably yours.

---

## 1. Don't Clone — Invent Instead

| What Amateurs Copy (Avoid!) | The Real Craft Principle to Steal (Do This!) |
|---|---|
| Reusing the exact same charcoal background + orange accent in every video | **Topic Dictates Materiality:** Give every video a fresh palette & tactile surface matched to its subject (blueprint paper for engineering, obsidian spotlight for physics, warm newsprint for economics/history, linen gallery for art). |
| Dropping cartoon stick figures or a crab mascot into unrelated topics | **Topic-Native Visual Metaphors:** Let physical objects, custom mechanisms, animated schematics, real data charts, and bespoke archival plates carry the story. |
| Repeating one fixed diagram (like a vertical orange line) across videos | **Diagram Type Follows Explanation Mode:** Use scale contrasts for trade-offs, glowing cutaway paths for internal physics, animated charts for trends, network flow graphs for systems, and geometric slices for deconstruction. |
| Random Ken Burns pans on static images | **Camera Motion as Cognitive Zoom:** Every pan, zoom, or parallax shift moves *along the explanatory axis* (macro object → internal material unit → active physics). |
| Hard-cutting between unrelated slides | **Stage & Object Continuity:** Keep lighting/stage logic coherent across connected beats, transforming or revealing objects inside the same physical space. |

---

## 2. The 6 Built-In Visual Worlds (Starting Points — Customize Freely!)

Every `MotionStudio` instance accepts a `world` preset **AND** a custom `palette` override, and individual scenes can switch surfaces mid-video (e.g., dark technical scenes alternating with warm editorial-paper analogy scenes):

| World ID | Primary Surface | Mood & Ideal Subjects |
|---|---|---|
| **`obsidian_lab`** | `obsidian_spotlight` | Deep studio spotlight + crisp cyan/amber accents — physics, space, quantum, computing, luxury objects |
| **`emerald_vault`** | `brushed_slate` | Deep matte emerald-charcoal + gold/mint accents — finance, semiconductors, macroeconomics, global trade |
| **`prussian_blueprint`** | `engineering_blueprint` | Technical drafting grid + burnt-orange/sky accents — mechanical engineering, aerospace, architecture, inventions |
| **`editorial_archive`** | `editorial_newsprint` | Warm archival cream newsprint + vermilion/navy ink — history, biographies, journalism, everyday analogies |
| **`museum_linen`** | `linen_gallery` | Woven gallery linen + warm ochre/slate-blue — art history, culture, design, philosophy |
| **`botanical_slate`** | `brushed_slate` | Deep forest slate + terracotta/sage — biology, chemistry, climate, earth science, medicine |

You can also invent a **100% custom palette** per video:
```js
const S = new MotionStudio(canvas, {
  format: 'long',
  palette: {
    surface: 'obsidian_spotlight',
    bg: '#160d18', bgCenter: '#2d1933',
    paper: '#f5efe6', ink: '#18141a',
    textLight: '#f6f2f8', textMuted: '#b8a8c2',
    accent: '#c084fc', accent2: '#f59e0b',
    highlight: 'rgba(245, 158, 11, 0.58)'
  }
});
```

---

## 3. Matching Visual Primitives to Explanation Modes

Choose the right visual tool for what the narrator is explaining *right now*:

1. **Impossible Scale / Trade-Off** → Side-by-side silhouette or object comparison on a shared ground plane (e.g., commercial boiler vs. miniature stove; tiny coin vs. towering volume stack).
2. **Internal Physics / Hidden Failure** → Custom cutaway cross-section or generated vintage patent schematic with **one glowing active path** (`drawStrokePath` + `drawFlowParticles` + `drawForceArrow` + `drawCalloutPointer`).
3. **Quantified Trend / Inflection Point** → Clean animated data graphics (`drawLineChart`, `drawBarChart`, `drawGaugeMeter`, `drawStatCounter`) — never cluttered Excel charts!
4. **System Interdependence / Supply Chain / Networks** → Animated node-link flow paths with traveling signal particles (`drawFlowParticles`) and `drawSplitView` comparisons.
5. **Deconstruction / Hidden Components** → Clean geometric exploded views or `drawShatteredSlices` (with circular/shape masks so zero square corners leak) + `drawTornCutout` specimens.
6. **Historical Turning Point / Proof** → `drawEditorialCard` or `drawFramedPrint` with animated `drawHighlighter` / `drawUnderline` sweeping across the exact primary-source sentence, anchored on `drawTimeline`.
7. **Sensory / Tactile Micro-Craft** → Selective `StudioMath.tactileJitter` (10–12fps stop-motion feel on paper cards/stickers) + `drawDieCutSticker` around custom topic objects + `drawVolumetricRay` atmospheric lighting.

---

## 4. Layout & Typography Discipline

- **One Primary Focus Per Beat:** Generous negative space directs attention effortlessly. Never cram 4 competing widgets onto one frame.
- **No Persistent Channel Header / Watermark Bar:** Keep frames clean like a documentary film, not a corporate slide deck.
- **Editorial Contrast:** Pair clean bold sans-serif (`700`) with italic serif (`Georgia`) for headlines, callouts, and philosophical beats.
- **Safe Zones:**
  - **Shorts (`1080×1920`):** Keep main visuals within `y = 210..1290`, `x = 80..1000`. Captions sit cleanly at `y = 1445` (above YouTube Shorts UI chrome).
  - **Long Documentaries (`1920×1080`):** Keep focal elements within `y = 110..930`, `x = 90..1830`. Lower-third citations sit discreetly at bottom-left (`x = 74, y = 1012`). Never burn karaoke narration captions over widescreen documentaries.
