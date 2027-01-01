---
name: impeccable-design
description: Critique a plain HTML page and redesign it with intentional typography, clear visual hierarchy, cohesive color tokens, accessible contrast, and mobile-first responsiveness—without altering a single visible word.
---

# Impeccable Design Skill (Offline Frontend Critique & Redesign)

Use this skill whenever asked to critique or elevate an existing plain web page (`before.html`) into a high-craft, responsive design (`after.html`) while keeping the copy unchanged.

## Phase 1 — Critique Before Editing
Inspect `before.html` and diagnose the top defects across five axes:
1. **Mobile & Layout Mechanics**: Fixed pixel widths (`width: 960px`), non-wrapping flex rows, horizontal overflow on `375px` viewports, cramped padding.
2. **Visual Hierarchy & Scale**: Flat heading-to-body ratio, uniform card boxes, no primary focal anchor, weak separation between stats, content, and actions.
3. **Color & Surface Discipline**: Cliché default gradients, harsh `#cccccc` borders, low-contrast muted labels (`#777777` on `#fafafa`), missing surface elevation or warmth.
4. **Typography & Rhythm**: Unconstrained line lengths, cramped `1.4` body line-height, missing tabular numerals on figures/timings, lack of letter-spacing control.
5. **Interactive Affordance & Accessibility**: Tiny buttons (`padding: 8px 16px`, `<44px` tap height), missing `:focus-visible` rings, undifferentiated primary vs secondary tiers.

## Phase 2 — Redesign Rules
1. **Preserve Exact Copy**: Keep every visible word, label, button caption, heading, and title identical between `before.html` and `after.html`. Use decorative inline SVGs (`aria-hidden="true"`, no `<text>`) and CSS tokens for visual craft.
2. **Offline-First Craft**: Zero external font CDNs, zero external JS/CSS libraries. Rely on curated local system font stacks (`system-ui`, `Georgia`, `ui-monospace`) with deliberate weights, tracking, and `tabular-nums`.
3. **Mobile-First Fluid Grid**: Replace fixed widths with `min(1120px, 100% - 2rem)`, `clamp()` fluid typography, CSS Grid (`auto-fit` / explicit mobile-to-desktop breakpoints), and `>= 44px` touch targets.
4. **Intentional Aesthetic Direction**: Choose a cohesive palette with CSS custom properties (`--bg`, `--surface`, `--ink`, `--accent`, `--border`), clear 3-level surface contrast, and distinct visual treatment for featured tiers (e.g., Builder Pass vs Visitor Pass).
5. **Accessible Focus & Reduced Motion**: Provide high-contrast `:focus-visible` outlines and `@media (prefers-reduced-motion: reduce)` guards.
