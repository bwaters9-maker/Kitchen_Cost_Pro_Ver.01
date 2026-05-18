# Kitchen Cost Pro — GitHub Project Board

## Overview
This document outlines the prioritized task structure for implementing the **Design System & UI Polish** across three phases.

Use this to create a GitHub Project board with columns: **Backlog**, **In Progress**, **In Review**, **Done**.

---

## Phase A: Design Tokens & Core Components (1 week)

**Goal:** Implement design tokens, build foundational components, update layouts.

### Epic: A1 — CSS Variables & Tailwind Configuration
- **A1.1** [DONE] Update `index.css` with new brand color tokens
  - Implement light + dark mode tokens
  - Test in browser DevTools
  
- **A1.2** [DONE] Update `tailwind.config.js` with spacing scale, typography, shadows
  - Add font-size scale (hero, h1–h3, body, small)
  - Add spacing scale (4px base unit, 1–7)
  - Add border-radius tokens (sm, md, lg)
  - Verify no conflicts with existing classes
  
- **A1.3** Create `lib/tokens.json` for external reference
  - Export colors, typography, spacing as JSON
  - Optional: use for design tool sync (Figma tokens plugin)
  
- **A1.4** Test token consistency across all pages
  - Verify no visual regressions
  - Check dark mode toggle works
  - Validate print preview

---

### Epic: A2 — Button & Form Components
- **A2.1** Update `Button` component with variants
  - Primary (filled navy), Secondary (outline), Ghost, Danger
  - Loading state with spinner
  - Minimum height 44px
  - Accessibility: aria-label on icon buttons
  
- **A2.2** Update `Input` component
  - Height 44px, padding 12px horizontal, 10px vertical
  - Focus: 2px solid navy outline
  - Error state: red border + error icon
  - Helper text support
  
- **A2.3** Update `Textarea` component
  - Same padding & focus as Input
  - Resize handle optional
  
- **A2.4** Create/update `Label` component
  - Small font (12px), semibold
  - Optional required indicator (*)
  
- **A2.5** Test form interactions
  - Tab navigation
  - Error display
  - Disabled states
  - Mobile keyboard behavior

---

### Epic: A3 — Card & Table Components
- **A3.1** Update `Card` component
  - White background, 1px border, shadow-md
  - Border-radius: 10px (md)
  - Padding: 24px
  - Variants: default, elevated
  
- **A3.2** Update Table component (used in Ingredients, Inventory)
  - Header: navy bg, white text, uppercase 12px
  - Body: alternating white/#edf2f7 rows
  - Numeric columns: right-aligned
  - Mobile: horizontal scroll or stacked
  
- **A3.3** Test table responsiveness
  - Desktop (>1024px): full table
  - Tablet (768–1024px): horizontal scroll
  - Mobile (<768px): stacked rows

---

### Epic: A4 — Recipe Detail Layout & Print
- **A4.1** Update `RecipeDetail` responsive layout
  - Desktop: 2-column (content 2/3, sidebar 1/3)
  - Mobile: single column, cost panel floats at bottom
  - Sticky save button
  
- **A4.2** Update `RecipePrintCard` template styling
  - Use serif titles (Playfair Display)
  - Generous margins (48px)
  - Cost summary with color-coded food cost % (green ≤30%, yellow ≤35%, red >35%)
  - Optional: QR code placeholder for shared link
  
- **A4.3** Test print preview
  - Chrome/Firefox print dialog
  - PDF export (existing html2canvas integration)
  - Page breaks and pagination
  - Font embedding verification

---

### Epic: A5 — Dark Mode Implementation
- **A5.1** Update `index.css` dark theme tokens
  - Dark background, light text
  - Accent remains green (#48bb78)
  - All semantic colors adjusted for dark
  
- **A5.2** Verify all components in dark mode
  - Cards, buttons, inputs
  - Tables and lists
  - Print preview (force light mode)
  
- **A5.3** Test dark mode toggle
  - Use existing theme context/library
  - Persist user preference
  - No flash on page load

---

### Epic: A6 — Accessibility & QA
- **A6.1** Run automated accessibility scans
  - Axe DevTools on all pages
  - Fix critical issues
  
- **A6.2** Keyboard navigation
  - Tab through all interactive elements
  - Focus indicators visible
  - Escape closes modals
  
- **A6.3** Manual QA checklist
  - Color contrast (WCAG AA)
  - Touch targets ≥44px
  - Screen reader testing (NVDA/JAWS)
  - Responsive design on real devices
  
- **A6.4** Performance check
  - Lighthouse audit
  - Fix CLS (Cumulative Layout Shift) issues
  - Verify no layout shifts on token updates

---

## Phase B: Recipe Book Generator & PDF Templates (1 week)

**Goal:** Build recipe book creation UI, PDF export pipeline, and cover designs.

### Epic: B1 — Recipe Book Wizard
- **B1.1** Create `pages/RecipeBookBuilder.jsx`
  - Step 1: Select recipes (multi-select, search, category filter)
  - Step 2: Configure book (title, subtitle, cover image, description)
  - Step 3: Review & customize (drag-to-reorder, preview)
  - Step 4: Generate & download
  
- **B1.2** Create recipe book state management
  - Store selections and metadata
  - Auto-calculate PDF size
  - Persist draft (localStorage)
  
- **B1.3** Implement "Quick Download" button
  - One-click export with default settings
  - Show progress toast

---

### Epic: B2 — PDF Generation
- **B2.1** Create `functions/generateRecipeBook.js` backend function
  - Accept array of recipe IDs and book metadata
  - Use jsPDF + html2canvas for rendering
  - Generate cover page with title, subtitle, author (chef profile)
  - Generate table of contents with page numbers
  - Append recipe cards (one per page)
  - Return PDF download link
  
- **B2.2** Optimize PDF generation
  - Stream output for large books (20+ recipes)
  - Cache static elements (header, footer)
  - Memory management for image processing
  
- **B2.3** Test PDF quality
  - Fonts embedded correctly
  - Images not pixelated
  - Page breaks at correct locations
  - Print preview matches screen

---

### Epic: B3 — Recipe Book Cover Design
- **B3.1** Create cover template component
  - Title (serif, navy, 48px)
  - Subtitle (sans, muted, 18px)
  - Chef name (if provided)
  - Bacchus Wine Bar branding
  - Optional background pattern (subtle texture)
  
- **B3.2** Create table of contents component
  - Recipe list with page numbers
  - Section headers (Appetizers, Entrées, etc.)
  - Page breaks every N items
  
- **B3.3** Test cover rendering in PDF
  - Text not cut off
  - Margins correct
  - Branding visible

---

### Epic: B4 — Chef Profile Integration
- **B4.1** Create `Chef` entity (or extend `User`)
  - Fields: name, title, bio, headshot_url, credentials
  
- **B4.2** Update `RecipeDetail` to display chef info
  - Small card at top or sidebar
  - Include in shared recipe view
  
- **B4.3** Include chef profile on recipe book cover
  - Optional headshot + bio
  - Contact info (optional)

---

### Epic: B5 — Recipe Book UX & Download
- **B5.1** Create success toast with download link
  - "Recipe book ready! Click to download."
  - Auto-download or manual click
  
- **B5.2** Add "Share Recipe Book" feature
  - Generate shareable link (similar to recipe share token)
  - Read-only recipe book preview
  
- **B5.3** Test download on all browsers
  - Chrome, Firefox, Safari, Edge
  - Mobile: save to device

---

### Epic: B6 — Tier 2B PDF Polish
- **B6.1** Enhance existing `RecipePrintCard`
  - Add chef signature line (print only)
  - Optional: dietary icons (vegan, GF, DF)
  - Optional: QR code linking to shared recipe
  
- **B6.2** Create printable index labels
  - For ingredient bottles/containers
  - Barcode + ingredient name + allergens

---

## Phase C: Premium Features & Enhancements (Optional)

**Goal:** Add magazine-style layouts, templates, analytics.

### Epic: C1 — Magazine-Style Layout
- **C1.1** Create 2-column recipe layout option
  - Left: ingredients, Right: instructions
  - Justified text, hanging indents
  
- **C1.2** Add decorative page breaks
  - Flourish dividers between sections
  - Chapter headers

---

### Epic: C2 — Template Gallery
- **C2.1** Create recipe book templates
  - Classic (simple), Modern (2-col), Elegant (serif-heavy)
  - User can choose template + customize colors
  
- **C2.2** Store templates as reusable configs
  - Save custom template as user profile preset
  - Share templates with team

---

### Epic: C3 — Email & Delivery
- **C3.1** Add "Email Recipe Book" feature
  - Attach PDF to email
  - Send to team members or clients
  
- **C3.2** Analytics: track downloads & opens
  - Log when recipe book is downloaded
  - Track shared recipe views

---

## Task Priority Matrix

### Must Have (Phase A + B)
1. Design tokens (CSS + Tailwind) ← **START HERE**
2. Button + Form components
3. Card + Table components
4. Recipe Detail layout polish
5. RecipePrintCard template
6. Dark mode
7. Recipe Book Wizard UI
8. PDF generation backend

### Should Have (Phase B + early C)
- Chef profile integration
- Recipe book cover design
- Table of contents generator
- Share recipe book link
- Accessibility audit

### Nice to Have (Phase C)
- Magazine layout option
- Template gallery
- Email delivery
- Analytics

---

## Estimation & Timeline

| Phase | Duration | Team Size | Start | End |
|-------|----------|-----------|-------|-----|
| A | 1 week | 1–2 devs | Now | +7 days |
| B | 1 week | 1–2 devs | +7 days | +14 days |
| C | 2 weeks | 1–2 devs | +14 days | +28 days |

---

## GitHub Issues Template

Copy and paste for each task:

```markdown
**Title:** [Phase A1.1] Update index.css with brand color tokens

**Description:**
Implement new design tokens in `index.css` following DESIGN_SYSTEM.md:
- Navy primary (#1a365d)
- Green accent (#48bb78)
- Charcoal text (#1a202c)
- Light gray background (#f7fafc)
- Light/dark mode variants

**Acceptance Criteria:**
- [ ] Colors defined in `:root` CSS variables
- [ ] Dark theme tokens created
- [ ] Visual regressions: none
- [ ] QA: tested in all pages

**Links:**
- Design System: DESIGN_SYSTEM.md
- Figma: [link]

**Labels:** design-system, phase-a
**Points:** 2
```

---

## Tracking & Standups

**Recurring:** Daily 10-min standup
- What's complete?
- What's blocking?
- QA sign-offs?

**Weekly:** Design review + QA checklist
- Compare implementation to spec
- Accessibility audit results
- Approve for next phase

---

## Sign-Off Criteria

Before moving to next phase:

### Phase A
- [ ] All design tokens implemented and tested
- [ ] Components updated: Button, Input, Card, Table
- [ ] RecipeDetail layout responsive on mobile + desktop
- [ ] Dark mode toggle works
- [ ] Accessibility audit: 0 critical issues
- [ ] Print preview validated

### Phase B
- [ ] Recipe Book Wizard complete with 4-step flow
- [ ] PDF generation working (single + batch recipes)
- [ ] Cover + TOC design matches spec
- [ ] Chef profile integrated
- [ ] Shared recipe book link working
- [ ] All files under 50MB

### Phase C
- [ ] Template gallery implemented
- [ ] Magazine layout rendering correctly
- [ ] Email delivery tested
- [ ] Analytics tracking events

---

## Resources & References

- **Design System:** `DESIGN_SYSTEM.md`
- **Figma Brief:** `FIGMA_BRIEF.md`
- **Component Library:** shadcn/ui docs + lucide-react
- **Testing:** Axe DevTools, Lighthouse, WAVE
- **PDF Tools:** jsPDF, html2canvas, PDFKit

---

**Created:** 2026-05-09
**Last Updated:** 2026-05-09
**Owner:** Base44 Design + Dev