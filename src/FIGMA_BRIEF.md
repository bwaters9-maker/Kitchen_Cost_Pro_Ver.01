# Kitchen Cost Pro — Figma Design Brief

## Overview
This brief provides visual specifications for all core UI components, layouts, and print templates. Use this alongside the **DESIGN_SYSTEM.md** for implementation.

---

## 1. Design Tokens (Reference)

### Colors
- **Primary:** #1a365d (Navy) — buttons, headers, focus states
- **Accent:** #48bb78 (Green) — success, highlights, CTAs
- **Text:** #1a202c (Charcoal) — body copy, headers
- **Background:** #f7fafc (Light Gray) — page backgrounds
- **Muted:** #718096 (Gray) — secondary text, disabled states
- **Border:** #cbd5e0 (Medium Gray) — dividers, card borders
- **Danger:** #e53e3e (Red) — destructive actions
- **Row Alt:** #edf2f7 (Very Light Blue) — table alternating rows

### Typography
- **Sans:** Inter (body, UI)
- **Serif:** Playfair Display (titles, print)
- **Hero:** 28px/36px
- **H1:** 24px/32px
- **H2:** 18px/26px
- **Body:** 15px/24px
- **Small:** 12px/18px

### Spacing
- Base unit: 4px
- Scale: 4, 8, 12, 16, 24, 32, 48 (1–7)

### Border Radius
- Small: 6px
- Medium: 10px
- Large: 16px

---

## 2. Core Components (Mockups to Create in Figma)

### 2.1 Button States
Create 4 variants:
1. **Primary (Filled)** — bg: navy, text: white, height: 44px, padding: 12px vertical, rounded-md
   - Hover: opacity 90%
   - Disabled: opacity 50%
   - Loading: spinner + aria-live text

2. **Secondary (Outline)** — border: 1px solid border-color, bg: transparent, text: primary
   - Hover: bg: light gray
   
3. **Ghost** — text-only, no background
   - Hover: text: primary color

4. **Danger** — bg: red, text: white (for delete actions)
   - Hover: opacity 90%

### 2.2 Card Component
- **Background:** white (#ffffff)
- **Border:** 1px solid var(--color-border)
- **Border Radius:** 10px (md)
- **Shadow:** 0 6px 18px rgba(10,10,10,0.08)
- **Padding:** 24px (inside)
- **Title:** H2 (18px), serif, navy
- **Body:** 15px, charcoal, line-height 1.5

### 2.3 Table (Ingredient List)
- **Header row:** navy bg, white text, uppercase 12px, padding: 8px vertical
- **Body rows:** 
  - Row 1: white
  - Row 2: #edf2f7
  - Repeating pattern
- **Numeric columns:** right-aligned
- **Mobile:** horizontal scroll or stacked rows

### 2.4 Form Inputs
- **Height:** 44px (touch-friendly)
- **Border:** 1px solid var(--color-border)
- **Border Radius:** 6px
- **Padding:** 12px horizontal, 10px vertical
- **Focus state:** 2px solid navy outline
- **Label:** above input, 12px, semibold
- **Helper text:** below input, 12px, muted gray
- **Error state:** border red, error icon + message

### 2.5 Recipe Detail Layout (Desktop)
```
┌─────────────────────────────────────┐
│ Recipe Name       [Share] [Print]   │
├─────────────────────────────────────┤
│                                     │
│  Left Content (2/3)   │ Right Panel │
│  - Ingredients        │ (1/3)       │
│  - Steps              │ - Costs     │
│  - Notes              │ - Scaler    │
│                       │ - Allergens │
│                       │             │
└─────────────────────────────────────┘
```

Mobile: Stack vertically, float cost panel on bottom.

### 2.6 Modal / Dialog
- **Backdrop:** black 80% opacity
- **Container:** white, rounded-lg, shadow-md, max-width: 600px
- **Header:** H1, close button (X) top-right
- **Content:** 24px padding
- **Footer:** action buttons, right-aligned
- **Animation:** fade-in + slide-up (180ms ease-out)

### 2.7 Share Link UI
- **Share Button:** Primary style, copy icon
- **Modal Content:**
  - Title: "Share this recipe"
  - URL field: readonly, copy button
  - Copy success: tooltip "Copied!" or toast
  - QR code (optional, Phase 2)

### 2.8 PDF Recipe Card Template
- **Page Size:** Letter (8.5×11) or A4
- **Margins:** 48px
- **Header:**
  - Kitchen Cost Pro badge (top-left)
  - Recipe name (large serif title)
  - Metadata: category, station, yield, time
  - Logo/branding (top-right)
- **Two-column layout:**
  - Left: ingredients table (with optional costs)
  - Right: instructions (numbered steps)
- **Footer:** "Bacchus Wine Bar — Recipe Card" + date
- **Cost Summary (if enabled):**
  - Total recipe cost
  - Cost per portion
  - Menu price
  - Food cost %

---

## 3. Figma File Structure

Organize components in Figma as follows:

```
Kitchen Cost Pro Design System
├── 🎨 Brand
│   ├── Colors (swatches)
│   ├── Typography
│   └── Icons (lucide-react reference)
├── 🔘 Components
│   ├── Button (primary, secondary, ghost, danger, loading)
│   ├── Input (default, focus, error, disabled)
│   ├── Card (default, title variant, recipe card)
│   ├── Table (header, body rows, mobile variant)
│   ├── Form (label + input + helper)
│   ├── Modal (dialog, confirm delete)
│   ├── Badge & Alerts
│   └── Toast (success, error, info)
├── 📄 Layouts
│   ├── Recipe Detail (desktop, tablet, mobile)
│   ├── Recipes List (grid, mobile)
│   ├── Ingredients Page
│   └── Inventory Page
├── 📖 Print Templates
│   ├── Recipe Card (single page)
│   ├── Recipe Book Cover
│   ├── Recipe Book TOC
│   └── Ingredient Label (if needed)
└── 🎬 Interactions
    ├── Button hover/disabled states
    ├── Modal animations
    └── Toast animations
```

---

## 4. Component Property Examples (for Figma Variants)

### Button Component
**Properties:**
- Variant: primary | secondary | ghost | danger
- State: default | hover | disabled | loading
- Size: sm | md | lg
- Icon: yes | no
- Label: text input

### Card Component
**Properties:**
- Type: default | recipe | summary
- Elevation: none | subtle | medium
- Padding: compact | default | spacious

### Input Component
**Properties:**
- State: default | focus | error | disabled
- Label: yes | no
- Helper text: yes | no

---

## 5. Design QA Checklist (Before Export)

- [ ] All colors use defined token colors (no arbitrary hex values)
- [ ] Typography follows the type scale (hero, h1–h3, body, small)
- [ ] Spacing uses 4px grid (no odd values like 7px, 23px)
- [ ] Minimum touch target: 44×44px for all buttons
- [ ] Focus states are visible (outline or shadow)
- [ ] Contrast ratios WCAG AA compliant (4.5:1 for normal text)
- [ ] Icons are consistent stroke weight (lucide-react style)
- [ ] Component variants properly documented in properties
- [ ] Mobile views tested at 375px, 812px, and tablet 768px
- [ ] Dark theme variants created for all components
- [ ] Print template margins and typography validated
- [ ] Pagination and page breaks defined for recipe book

---

## 6. Handoff to Development

1. **Export Figma file as PDFs (per section):**
   - Brand tokens
   - Button component states
   - Form inputs
   - Cards & layouts
   - Print templates

2. **Provide Figma link** to development team (read-only)

3. **Create a Storybook instance** showcasing:
   - All button variants
   - Card types
   - Form patterns
   - Recipe layouts (responsive)

4. **Commit tokens to repo:**
   - CSS variables in `index.css` ✓
   - Tailwind config updates ✓
   - Design tokens JSON (optional, for theme tools)

---

## 7. Approval Sign-Off

- [ ] Design approved by product lead
- [ ] Development team reviewed component specs
- [ ] QA validated against checklist
- [ ] Figma file locked for reference

---

**Next Steps:**
1. Create Figma file with above structure
2. Design each component with all variants
3. Export design specs PDF
4. Update GitHub Project board with linked tasks
5. Begin Phase A implementation (buttons, cards, forms)