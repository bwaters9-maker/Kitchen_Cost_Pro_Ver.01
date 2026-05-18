# Kitchen Cost Pro — Visual Design System & Implementation Spec

**Purpose:** Give Base44 and any frontend developer a single source of truth to make every visual detail top‑notch and consistent across the site and generated assets (PDFs, recipe books, share pages).

**How to use:** Implement tokens in Tailwind / CSS variables, build components from the patterns below, and verify against the QA checklist before marking work complete.

---

## 1) Design Principles

- Minimal, professional, chef‑centric — avoid cliché imagery and clip art.
- High contrast, accessible, and colorblind‑friendly.
- Generous whitespace and readable typography (booklike rhythm for printed pages).
- Consistent micro‑interactions that feel purposeful (no gratuitous animations).
- Brand-first: consistent header, footer, and PDF styling match the app.

---

## 2) Brand Tokens (use as CSS vars + Tailwind theme)

Colors (final):
- --color-primary: #1a365d; /* Navy */
- --color-accent: #48bb78; /* Green */
- --color-text: #1a202c; /* Charcoal */
- --color-bg: #f7fafc; /* Light gray */
- --color-muted: #718096; /* muted text */
- --color-border: #cbd5e0; /* medium gray */
- --color-row: #edf2f7; /* table row alt */

Semantic tokens:
- --bg-surface: var(--color-bg)
- --text-default: var(--color-text)
- --muted: var(--color-muted)
- --success: var(--color-accent)
- --danger: #e53e3e

Typography:
- --font-sans: Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI";
- --font-serif: "Playfair Display", Georgia, serif;
- --type-scale-hero: 28px/36px
- --type-scale-h1: 24px/32px
- --type-scale-h2: 18px/26px
- --type-scale-body: 15px/24px
- --type-scale-small: 12px/18px

Spacing scale (base 4px):
- --space-1: 4px
- --space-2: 8px
- --space-3: 12px
- --space-4: 16px
- --space-5: 24px
- --space-6: 32px
- --space-7: 48px

Border radius:
- --radius-sm: 6px
- --radius-md: 10px
- --radius-lg: 16px

Shadows:
- --shadow-sm: 0 1px 2px rgba(10, 10, 10, 0.04)
- --shadow-md: 0 6px 18px rgba(10,10,10,0.08)

---

## 3) Tailwind config snippet (suggested)

Add these to `tailwind.config.js` theme.extend:

```js
colors: {
  primary: '#1a365d',
  accent: '#48bb78',
  text: '#1a202c',
  bg: '#f7fafc',
  muted: '#718096',
  border: '#cbd5e0',
  row: '#edf2f7'
},
fontFamily: {
  sans: ['Inter', 'system-ui', 'sans-serif'],
  serif: ['Playfair Display', 'Georgia', 'serif']
},n
spacing: {
  '1': '4px', '2': '8px', '3': '12px', '4': '16px', '5': '24px', '6': '32px'
},
borderRadius: { sm: '6px', md: '10px', lg: '16px' }
```

Note: Export these same tokens to CSS variables so PDFs and print styles reuse exact values.

---

## 4) Core Components & Patterns

Implement shared components with prop-driven APIs and variant styles.
Aim for small, composable components that can be reused in print and web.

Components:

1. App Shell (Header, Footer, Primary Nav)
- Header: compact, left logo, center app title optional, right user menu
- Use sticky header on desktop, collapsible on mobile
- Footer: copyright, website, contact

2. Buttons
- Primary (filled) — bg: primary, text: white, rounded-md, 12px vertical padding
- Secondary (outline) — border: border color, bg: transparent
- Ghost — subtle text-only actions
- IconButton — circular, accessible label
- Loading state: replace label with spinner + aria-live

3. Cards
- Soft background (white), border: 1px solid var(--color-border), border-radius md, shadow-sm
- Use headings H2 (18px) for card title, body text 15px

4. Tables (Ingredients)
- Header row: navy background (#1a365d) with white text, uppercase small font
- Body rows: alternate between white and var(--color-row)
- Numeric columns right-aligned
- Mobile: collapse to stacked rows or allow horizontal scroll

5. Forms & Inputs
- Accessible labels above inputs, helper text below
- Inline validation messages with red tones and icons
- Disabled states visible and high-contrast
- Inputs height: 44px for touch targets

6. Recipe Detail Layout
- Two-column layout on desktop: left content (recipe steps), right cost & metadata card
- Mobile: single column with metadata card collapsed into sticky bottom sheet
- Print template uses single column with generous margins and serif headings

7. Modal & Dialogs
- Use centered modal with focus trap, close via Escape
- Confirm Delete dialog is already present; ensure visual hierarchy prioritizes the action button with red background for destructive

8. Toasts & Alerts
- Non-blocking toasts at top-right for success (green), errors (red)
- Accessible announcements via aria-live regions

9. Share UI
- Share button: primary style with copy icon
- On success: tooltip or small toast "Link copied"

10. PDF / Print Styles
- Reuse the same typography scale but switch title to serif
- Set page size: letter (8.5x11) and A4 alternative
- Avoid interactive elements (no buttons) in print view
- Page number footer and header optional

---

## 5) Motion & Micro‑interaction Guidelines

- Default duration: 180ms–260ms for state transitions
- Easing: cubic-bezier(.2,.8,.2,1)
- Use subtle scale + opacity for button hover
- Use slide/fade for modals (no dramatic parallax)
- Use number transitions for cost updates (count up animation)

Accessibility:
- Motion toggle in user settings to reduce animations

---

## 6) Imagery & Iconography

- Icons: use lucide-react (already in project) for consistent stroke icons
- Photos: headshot for profile should be neutral background, high-res square
- Avoid stock food photography on main app UI; use high-quality black & white hero on landing if needed
- Use SVGs for logos and UI icons

---

## 7) Dark Mode

- Implement with `next-themes` toggling `data-theme="dark"` root attribute
- Dark tokens:
  - --bg: #0f1724
  - --surface: #0b1220
  - --text: #e6eef8
  - --muted: #94a3b8
  - Keep accent (#48bb78) same for recognition
- Verify PDF print should default to light theme (user chooses)

---

## 8) Print / Recipe Book Specifics

Visual priorities:
- Serif titles (Playfair Display) for an authoritative look
- Generous margins and line-height: 1.5–1.6 for body
- Table of contents as plain list with page numbers
- Keep costs optional: private vs public variants

Layout options:
- Single-column for print (book style)
- Two-column magazine layout as premium option (Phase 2)

Assets needed:
- Logo SVG
- Optional cover background pattern (subtle texture)
- Chef headshots (profile)

---

## 9) Accessibility & QA Checklist

Visual QA checklist (must pass before release):
- [ ] Contrast: All text meets WCAG AA
- [ ] Keyboard: All interactive elements reachable via Tab
- [ ] Screen reader: All images have alt text; buttons have aria-labels
- [ ] Focus states visible (2px solid outline or box-shadow)
- [ ] Touch target sizes >= 44x44px
- [ ] Headline hierarchy consistent across pages
- [ ] No layout shift on load (CLS < 0.1)
- [ ] PDFs readable; fonts embedded or substituted reliably

Design QA checklist:
- [ ] Spacing consistent with spacing scale
- [ ] Buttons same height and visual weight across pages
- [ ] Table alignment and numeric formatting consistent
- [ ] Mobile views tested on iOS/Android real devices

---

## 10) Developer Handoff & Tooling

- Provide a Figma file (components: buttons, cards, tables, recipe page, cover) and link
- Provide tokens in JSON for theming and for Tailwind config
- Create Storybook (or simple component previews) for each component
- Add visual regression testing (Percy or Chromatic optional)

---

## 11) Implementation Roadmap & Acceptance Criteria

Phase A (1 week):
- Implement CSS variables + Tailwind token sync
- Build updated Button, Card, Table, Form components
- Update RecipeDetail layout and print template
- Add theme toggle and dark tokens
- Acceptance: No visual regressions; QA checklist passed

Phase B (1 week):
- Recipe Book generator + cover templates (PDF)
- TOC + index generation
- Acceptance: Recipe book looks like provided mock; print and PDF tests pass

Phase C (optional):
- Premium magazine layout
- Saveable book templates, email delivery

---

## 12) Acceptance Criteria (Summary)

- Visual tokens are implemented and used across UI
- Recipe pages and PDFs share typographic rhythm and brand tokens
- All pages responsive and match specs in Figma
- No accessibility violations (must pass automated scans and manual check)
- Design QA checklist passed

---

If you want, I will:
- Draft a Figma brief and a small set of component mockups
- Commit this spec to `BASE44_DESIGN_SYSTEM.md` in the repo (done)
- Create a GitHub Issue/Project board with tasks for Base44 (optional)

Shall I proceed to create the Figma brief and add the project board with prioritized tickets for UI polish and the recipe book?