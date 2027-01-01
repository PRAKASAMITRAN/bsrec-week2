# Project 17 — Same Page, New Design (Section D · Skills & Design)

Built a plain college fest landing page (**TECHNOVA 2026**) without any design skill (`before.html`), audited its layout/visual defects using a design critique skill ([skills/impeccable-design/SKILL.md](skills/impeccable-design/SKILL.md)), and redesigned the exact same words into a mobile-friendly daylight studio page (`after.html`) plus a bonus dark Swiss-grid variant (`after-editorial.html`).

## Contents
- [before.html](before.html) — Step 1: Plain build without a design skill (fixed `960px` container, generic purple gradient, flat gray cards).
- [after.html](after.html) — Step 3: Redesigned with the design skill (**100% identical visible words**, responsive down to phone width).
- [after-editorial.html](after-editorial.html) — Bonus second design direction (dark Swiss technical poster grid, also **100% identical visible words**).
- [index.html](index.html) — Offline side-by-side comparison viewer with Desktop / Phone (`375px`) toggle and live word-parity check.
- [skills/impeccable-design/SKILL.md](skills/impeccable-design/SKILL.md) — Reusable offline design-critique and redesign skill.
- [critique.md](critique.md) — Full Step 2 audit of `before.html` and breakdown of design improvements.
- [verify.py](verify.py) — Offline Python checker verifying word parity, zero external URLs, and mobile CSS rules.
- [prompts.md](prompts.md) — Ordered prompts used to build and verify the project.

## How to Run & Verify (Offline)
1. Open [index.html](index.html) directly in any browser (or serve locally with `python -m http.server`) to compare `before.html`, `after.html`, and `after-editorial.html` in Desktop and Phone (`375px`) modes.
2. Run the automated verification script:
   ```bash
   python verify.py
   ```

## 4 Design Changes & Why Each One Helps
1. **Fluid Mobile-First Grid (`min(1120px, 100% - 2rem)`) & `46px` Touch Targets**: Replaced `before.html`'s hardcoded `960px` width and non-wrapping flex rows with responsive CSS Grid and stacked mobile breakpoints, eliminating horizontal scrolling on phones and making buttons/inputs easy to tap.
2. **Intentional Surface & Color Hierarchy**: Swapped the generic `#6c5ce7` purple gradient and uniform `#cccccc` borders for a warm archival paper canvas (`#f6f3ec`), elevated cards (`#fffdf9`), signal vermilion primary actions (`#d9480f`), and a dark telemetry/Builder Pass anchor—guiding attention without adding any extra text.
3. **Fluid Typographic Scale & Tabular Numerals**: Applied `clamp()` display sizing, constrained subtitle width (`54ch`), and monospace `tabular-nums` on stats, timings, and pass prices (`₹199`, `₹499`), turning flat paragraphs into scannable blocks.
4. **Sticky Navigation, Focus Rings & Reduced Motion**: Added a frosted sticky header, high-contrast `:focus-visible` outlines, and `@media (prefers-reduced-motion: reduce)` guards for better keyboard accessibility and comfort.

## Done When Checklist
- [x] You have both `before.html` and `after.html`.
- [x] The words in both files match (verified automatically by `verify.py`).
- [x] The redesign works on a phone (`375px` responsive layout verified in `index.html` and `verify.py`).
- [x] You can name 3 design changes and why each one helps (4 documented above and in [critique.md](critique.md)).
