# Design Critique: `before.html` → `after.html`

Following the `impeccable-design` skill workflow, we audited `before.html` first before writing a single line of redesign CSS.

## Audit of `before.html` (Plain Build)
1. **Broken Mobile Layout**: `.container` and `.nav-bar` hardcode `width: 960px`, forcing horizontal scroll and clipped navigation on a 375px phone screen. `.cards`, `.passes`, and `.schedule-row` use rigid `display: flex` with no `flex-wrap` or column stack, squeezing 3 cards into narrow unreadable strips on small screens.
2. **Generic "AI Default" Palette & Flat Surfaces**: Uses the overused `#6c5ce7`→`#a29bfe` linear gradient header and flat `#ffffff` boxes with `#cccccc` 1px borders—everything looks equally important and visually indistinguishable.
3. **Weak Typographic Hierarchy**: `Arial` at `28px` H1 vs `22px` H2 lacks contrast and authority; stats (`1,200+`, `36 hrs`, `₹2,50,000`) lack `tabular-nums` and proper visual framing; body text spans full 930px width without a comfortable reading measure.
4. **Undifferentiated Actions & Passes**: `Visitor Pass` and `Builder Pass` look identical, and form inputs + buttons are undersized (`padding: 7px` / `8px 16px`), falling short of comfortable `44px` mobile touch targets and lacking visible `:focus-visible` states.

---

## Key Design Changes Made (and Why Each Helps)

### 1. Fluid Mobile-First Layout & Responsive Breakpoints
- **What changed**: Replaced fixed `960px` containers with `width: min(1120px, 100% - 2rem)`, stacked navigation and schedule rows cleanly on narrow screens, switched `.cards` and `.passes` to responsive CSS Grid (`grid-template-columns`), and enlarged all buttons and inputs to at least `44px–48px` tap height.
- **Why it helps**: Eliminates horizontal scrolling on phones (320px–430px), keeps card text readable without squishing, and ensures thumb-friendly tapping on mobile devices.

### 2. Intentional Color System & Surface Hierarchy (Daylight Maker Studio)
- **What changed**: Replaced the cliché purple gradient and uniform gray borders with a warm paper-and-ink daylight palette (`#f6f3ec` warm stone canvas, `#fffdf9` elevated cards, `#14171a` crisp ink, `#d9480f` signal vermilion accent, and `#0f766e` secondary teal highlight) plus a dark-ink featured frame for the `Builder Pass` and hero telemetry panel.
- **Why it helps**: Creates immediate visual separation between background canvas, content cards, and high-priority actions—guiding the visitor's eye straight to the hero CTA, flagship tracks, and primary Builder Pass without adding a single extra word.

### 3. Expressive Typography, Tabular Metrics & Visual Anchors
- **What changed**: Introduced fluid `clamp()` display sizing (`clamp(2.1rem, 4.5vw, 3.6rem)`) with tight `-0.03em` tracking, constrained subtitle line measure (`58ch`), applied `font-variant-numeric: tabular-nums` and crisp monospace eyebrows for dates, timings, and prize metrics, and added subtle inline geometric SVG track badges (`aria-hidden="true"`).
- **Why it helps**: Turns a dense wall of uniform text into scannable editorial blocks where dates, prices (`₹199` / `₹499`), and timings (`09:00 AM – 09:00 PM`) stand out effortlessly at a glance.

### 4. Interactive Focus, Accessibility & Form Ergonomics
- **What changed**: Added sticky frosted header navigation, high-contrast `:focus-visible` outlines, smooth hover elevation (guarded by `@media (prefers-reduced-motion: reduce)`), and a structured two-column registration card pairing the instruction copy with properly spaced, full-height form controls—plus smart pass buttons that pre-select the corresponding track/pass context smoothly.
- **Why it helps**: Improves keyboard navigation, accessibility contrast (`>= 4.5:1`), and form completion confidence while keeping the entire experience offline and zero-dependency.

---

## Bonus Second Direction: `after-editorial.html` (Dark Signal / Swiss Tech Poster)
To test a second design skill aesthetic on the exact same words, `after-editorial.html` applies a **high-contrast dark-slate Swiss technical grid** (`#0b0f14` obsidian canvas, `#131a22` panels, `#f59e0b` amber & `#38bdf8` cyan hairline accents, and structural grid dividers). Both `after.html` and `after-editorial.html` pass the exact same 100% word-parity check against `before.html`.
