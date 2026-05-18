# BASE44 TIER 2 DEVELOPMENT INSTRUCTIONS

**Project:** Kitchen Cost Pro  
**Phase:** TIER 2 - UX Polish + Core Features + Monetization  
**Timeline:** 1-2 weeks  
**Status:** TIER 1 Security ✅ Complete

---

## 📌 OVERVIEW

TIER 1 security is complete. Now we're building the core value loop:

**User Journey:** Sign up → Create recipe → Add ingredients → View costs → Export PDF → Pay → Get PDF

This phase includes:
1. Visual polish (dark mode, animations, empty states)
2. Recipe management (create, edit, calculate costs)
3. PDF export with professional formatting
4. Stripe payment integration
5. Mobile responsiveness

---

## 🎨 SECTION 1: UI/UX POLISH

### 1.1 Dark Mode Implementation
**Dependencies:** `next-themes` (already in package.json)

**Tasks:**
- [ ] Add dark mode toggle button in user menu (top-right corner)
- [ ] Use `next-themes` to persist user preference (localStorage)
- [ ] Define dark mode color scheme:
  - Light background: #FFFFFF
  - Dark background: #0F172A (or #1A1F2E)
  - Light text: #000000
  - Dark text: #FFFFFF
  - Accent colors: adjust brightness for dark mode
- [ ] Test all UI components in both light + dark modes
- [ ] Ensure contrast ratios meet WCAG AA (4.5:1 minimum for text)
- [ ] System preference detection (auto-enable dark if OS dark mode enabled)

**Files to modify/create:**
- Theme provider wrapper (root layout)
- Dark mode toggle component
- TailwindCSS dark mode colors

---

### 1.2 Color Palette Standardization
**Current:** Likely using Radix UI defaults + random colors  
**Goal:** Cohesive, professional 5-6 color system

**Define these colors:**
```
Primary: #3B82F6 (Blue - action buttons, links, highlights)
Secondary: #8B5CF6 (Purple - secondary actions)
Success: #10B981 (Green - confirmations, success states)
Warning: #F59E0B (Amber - warnings, alerts)
Danger: #EF4444 (Red - destructive actions, errors)
Neutral: #6B7280 (Gray - text, borders, backgrounds)
```

**Tasks:**
- [ ] Create a color tokens file (document/constant)
- [ ] Replace all hardcoded colors with tokens
- [ ] Update TailwindCSS config to use new palette
- [ ] Audit all UI elements to use consistent colors
- [ ] Ensure dark mode versions of all colors
- [ ] Test contrast ratios in both light + dark modes

---

### 1.3 Micro-animations & Transitions
**Dependencies:** `framer-motion` (already in package.json)

**Tasks:**
- [ ] Page transitions: Fade + slight scale on page load (duration: 200ms)
- [ ] Button interactions:
  - [ ] Hover: Slight scale (1.02x) + color shift
  - [ ] Click: Press animation (0.98x scale)
  - [ ] Loading state: Spinner inside button, text hidden
- [ ] Form interactions:
  - [ ] Input focus: Glow effect (box-shadow highlight)
  - [ ] Validation feedback: Shake animation on error
  - [ ] Success feedback: Green checkmark with pop-in animation
- [ ] Card hover effects: Subtle lift (shadow increase)
- [ ] Modal open/close: Fade + scale from center
- [ ] Toast notifications: Slide in from bottom-right, fade out
- [ ] All animations should be ≤300ms (feel snappy, not sluggish)

**Acceptance criteria:**
- No animation should feel janky or stutter
- Animations should enhance, not distract
- Disable animations for users with `prefers-reduced-motion`

---

### 1.4 Empty State Designs
**Current:** Likely showing blank/nothing when no data exists  
**Goal:** Beautiful, helpful empty states with CTAs

**Create empty states for:**

#### "No Recipes Yet"
```
┌─────────────────────────────┐
│   📋 No Recipes Yet         │
│                             │
│ Create your first recipe    │
│ to get started.             │
│                             │
│ [+ Create Recipe] button    │
└─────────────────────────────┘
```

**Design:**
- [ ] Centered icon (using Lucide React icons)
- [ ] Friendly headline
- [ ] Brief description
- [ ] Primary CTA button linking to create form
- [ ] Optional: Link to help/tutorial

#### "No Search Results"
```
┌─────────────────────────────┐
│   🔍 No Recipes Found       │
│                             │
│ Try adjusting your search   │
│ or filters.                 │
│                             │
│ [Clear Filters] button      │
└─────────────────────────────┘
```

#### "No Ingredients Yet" (in recipe detail)
```
┌─────────────────────────────┐
│   🥘 No Ingredients Added   │
│                             │
│ Add ingredients to see      │
│ recipe cost calculation.    │
│                             │
│ [+ Add Ingredient] button   │
└─────────────────────────────┘
```

**Tasks:**
- [ ] Create reusable `<EmptyState>` component
- [ ] Design for each empty state type
- [ ] Test on mobile (ensure readability)
- [ ] Match brand colors/typography

---

### 1.5 Loading Skeleton Screens
**Current:** Likely using spinners or showing nothing  
**Goal:** Show content structure while loading (feels faster)

**Create skeletons for:**
- [ ] Recipe list (show 3 recipe cards with gray placeholders)
- [ ] Recipe detail page (show recipe header + ingredients section placeholders)
- [ ] Dashboard (show stat cards + charts with shimmer effect)

**Implementation:**
- [ ] Create `<Skeleton>` component (gray animated bar)
- [ ] Add shimmer animation (moving gradient effect)
- [ ] Match exact layout of loaded content
- [ ] Use throughout app instead of spinners

**Skeleton example:**
```
┌────────────────────────────┐
│ ▓▓▓▓▓▓▓ (recipe title)    │
│ ▓▓▓▓ (description)         │
│                            │
│ Ingredients:               │
│ ▓▓▓▓▓ ▓ ▓▓▓ (ingredient 1) │
│ ▓▓▓▓▓ ▓ ▓▓▓ (ingredient 2) │
│                            │
│ Total: ▓▓▓▓ (cost)         │
└────────────────────────────┘
```

---

### 1.6 Mobile Responsiveness
**Current:** Likely desktop-first  
**Goal:** Mobile-first, tested on real devices

**Tasks:**
- [ ] Test on iPhone (multiple sizes: SE, 12, 14 Pro)
- [ ] Test on Android (multiple sizes: Pixel 4, 6)
- [ ] Verify on tablet (iPad, Galaxy Tab)

**Specific mobile checks:**
- [ ] All buttons/clickable elements are ≥44x44px
- [ ] Forms stack vertically (not side-by-side)
- [ ] Text is readable without zooming (16px+ for body)
- [ ] Navigation accessible (hamburger menu or bottom tab bar)
- [ ] Images are responsive (use `<img srcSet>` or CSS media queries)
- [ ] No horizontal scrolling
- [ ] Touch interactions work (no hover-only interactions)
- [ ] Safe area respected (notch, home indicator)

**Files to modify:**
- All page layouts (add mobile breakpoints)
- Form components (stack vertically on mobile)
- Navigation (hamburger on mobile, full nav on desktop)
- Images (optimize sizes)

---

## 🍳 SECTION 2: RECIPE MANAGEMENT FEATURES

### 2.1 Create Recipe Form
**User Story:** Chef creates a new recipe with name, description, and serving size

**Form Fields:**
- [ ] Recipe name (required, text input, 255 char max)
- [ ] Description (optional, textarea, 1000 char max)
- [ ] Yield/Servings (required, number input, min 1, max 100)
- [ ] Category (optional, dropdown: Appetizers, Mains, Sides, Desserts, etc.)
- [ ] Tags (optional, multi-select: Vegetarian, Gluten-Free, Seasonal, etc.)

**Validation:**
- [ ] Recipe name is required
- [ ] Yield must be > 0
- [ ] Show real-time validation feedback
- [ ] Disable submit button while loading
- [ ] Show success toast: "Recipe created!"

**Database Schema:**
```
recipes {
  id: uuid (primary key)
  user_id: uuid (foreign key to users)
  name: string (255)
  description: string (1000)
  yield: integer (servings)
  category: string
  tags: array of strings
  created_at: timestamp
  updated_at: timestamp
  is_active: boolean (soft delete)
}
```

**Files to create/modify:**
- [ ] `components/RecipeForm.jsx` (form component)
- [ ] `pages/RecipeCreate.jsx` (page)
- [ ] Recipe database table + migration
- [ ] API endpoint: `POST /api/recipes`

---

### 2.2 Add Ingredients to Recipe
**User Story:** Chef adds ingredients with quantities and costs to calculate recipe cost

**Form Fields (per ingredient):**
- [ ] Ingredient name (required, text input or dropdown if creating vendors/ingredients DB)
- [ ] Quantity (required, number input)
- [ ] Unit (required, dropdown: g, oz, cup, tbsp, tsp, ml, l, count, etc.)
- [ ] Cost per unit (required, number input, 2 decimal places)
- [ ] Supplier/Vendor (optional, dropdown)

**Auto-calculations:**
- [ ] Total ingredient cost = Quantity × Cost per unit
- [ ] Update recipe total cost in real-time as ingredients are added
- [ ] Calculate cost per serving = Total cost ÷ Yield

**UI:**
- [ ] Table/list showing all ingredients in recipe
- [ ] "Add Ingredient" button at bottom of list
- [ ] Delete button on each ingredient row (with confirm dialog ✅ already done)
- [ ] Edit inline or open modal
- [ ] Show running total (recipe cost, cost per serving)

**Database Schema:**
```
recipe_ingredients {
  id: uuid (primary key)
  recipe_id: uuid (foreign key)
  ingredient_name: string
  quantity: float
  unit: string
  cost_per_unit: float (decimal)
  supplier: string (optional)
  created_at: timestamp
  updated_at: timestamp
  is_active: boolean (soft delete)
}
```

**Files to create/modify:**
- [ ] `components/IngredientForm.jsx` (add ingredient modal/form)
- [ ] `components/IngredientsList.jsx` (table of ingredients)
- [ ] `components/RecipeDetail.jsx` (parent component showing ingredients + calculations)
- [ ] Ingredient database table + migration
- [ ] API endpoints:
  - `POST /api/recipes/:id/ingredients`
  - `PUT /api/recipes/:id/ingredients/:ingredientId`
  - `DELETE /api/recipes/:id/ingredients/:ingredientId`

---

### 2.3 Auto-Calculate Recipe Costs
**Calculation Logic:**

```javascript
// For each recipe:
totalRecipeCost = sum of all ingredient costs
costPerServing = totalRecipeCost / yield

// Example:
// Ingredients: Pasta ($2) + Sauce ($3) + Oil ($0.50) = $5.50 total
// Yield: 4 servings
// Cost per serving: $5.50 / 4 = $1.375 (rounded to $1.38)
```

**Tasks:**
- [ ] Implement calculation function on backend
- [ ] Re-calculate whenever ingredients are added/edited/deleted
- [ ] Display total recipe cost prominently
- [ ] Display cost per serving
- [ ] Show ingredient breakdown (visual breakdown pie chart optional)
- [ ] Update in real-time as user adds ingredients

---

### 2.4 Edit/Delete Recipes
**Edit:**
- [ ] Open recipe in edit mode (same form as create, but pre-filled)
- [ ] All fields editable
- [ ] Show "Save" button instead of "Create"
- [ ] Success toast: "Recipe updated!"
- [ ] Handle ingredient edits within recipe detail

**Delete:**
- [ ] Delete button on recipe detail or list
- [ ] Show confirm dialog: "Are you sure? This cannot be undone." ✅ (already implemented)
- [ ] Soft delete (set is_active = false)
- [ ] Remove from user's recipe list immediately
- [ ] Show success toast: "Recipe deleted"

---

### 2.5 Recipe List View with Search/Filter/Sort
**Display:**
- [ ] Show all user's recipes in a grid or list
- [ ] Card layout with:
  - Recipe name
  - Description (first 100 chars + "...")
  - Category badge
  - Cost per serving (in large, prominent font)
  - Edit + Delete buttons (or context menu)
  - Click card to view full recipe detail

**Search:**
- [ ] Search by recipe name (real-time, client-side filtering)
- [ ] Search box with clear button
- [ ] Show result count

**Filter:**
- [ ] Filter by category (multi-select: Appetizers, Mains, etc.)
- [ ] Filter by tags (multi-select: Vegetarian, Gluten-Free, etc.)
- [ ] Show active filters with X button to remove
- [ ] "Clear all filters" button

**Sort:**
- [ ] Sort by: Name (A→Z), Cost (Low→High, High→Low), Date Created (Newest first)
- [ ] Dropdown or button toggle

**URL State:**
- [ ] Store search/filter/sort in URL params: `/recipes?search=pasta&category=mains&sort=cost_asc`
- [ ] Allows bookmarking/sharing filtered views

**Files to create/modify:**
- [ ] `pages/Recipes.jsx` (list page with search/filter/sort)
- [ ] `components/RecipeCard.jsx` (individual recipe card)
- [ ] `components/RecipeFilters.jsx` (filter UI)
- [ ] API endpoint: `GET /api/recipes?search=&category=&sort=`

---

### 2.6 Markup Calculation (Cost → Selling Price)
**User Story:** Chef calculates selling price by applying a markup percentage to recipe cost

**Form Fields:**
- [ ] Markup percentage (e.g., 40% = cost × 1.4)
- [ ] Show live calculation: "At 40% markup, selling price is $X"

**Calculation:**
```javascript
markupPercentage = 40  // (user input)
profitMargin = markupPercentage / 100
sellingPricePerServing = costPerServing * (1 + profitMargin)

// Example:
// Cost per serving: $1.38
// Markup: 40%
// Selling price: $1.38 × 1.4 = $1.93
```

**Tasks:**
- [ ] Add "Markup %" input field to recipe detail
- [ ] Display calculated selling price per serving
- [ ] Show profit per serving (selling price - cost)
- [ ] Store markup preference (optional, for future pricing suggestions)
- [ ] Display on PDF export

**Files to modify:**
- [ ] `components/RecipeDetail.jsx` (add markup input)
- [ ] Calculation logic
- [ ] Update recipes table schema to optionally store markup preference

---

## 📄 SECTION 3: PDF EXPORT

### 3.1 Professional PDF Export
**User Story:** Chef exports recipe as professional PDF with branding, costs, and pricing

**Dependencies:** `jsPDF` + `html2canvas` (already in package.json)

**PDF Content:**
- [ ] Header with app logo + "Kitchen Cost Pro"
- [ ] Recipe name (large, prominent)
- [ ] Recipe description
- [ ] Yield/Servings
- [ ] Ingredients table:
  - Ingredient name | Qty | Unit | Cost/Unit | Total
  - Nice formatting, alternating row colors
- [ ] Cost Summary:
  - Total Recipe Cost
  - Cost Per Serving
  - Suggested Selling Price (at markup %)
  - Profit Per Serving
- [ ] Footer with date generated + user info

**PDF Styling:**
- [ ] Professional colors (match app branding)
- [ ] Good spacing + readability
- [ ] Portrait orientation
- [ ] A4 page size

**Generation Process:**
1. User clicks "Export PDF" button on recipe detail
2. Create HTML representation of recipe (hidden div or component)
3. Use html2canvas to convert HTML → image
4. Use jsPDF to embed image + add structured PDF elements
5. Trigger browser download: `recipe-name-date.pdf`

**Files to create/modify:**
- [ ] `components/RecipePDFTemplate.jsx` (HTML template for PDF)
- [ ] `utils/pdfExport.js` (jsPDF generation logic)
- [ ] `pages/RecipeDetail.jsx` (add export button)

**Testing:**
- [ ] Generate PDFs for 3+ sample recipes
- [ ] Check formatting on different browsers (Chrome, Safari, Firefox)
- [ ] Verify file size is reasonable (<5MB)
- [ ] Test print-to-PDF as backup

---

### 3.2 Client Branding Support
**Future Feature (Phase 2.5):** Allow users to customize PDF with their branding

**For now, implement:**
- [ ] App branding in PDF (Kitchen Cost Pro logo, colors)
- [ ] User name in footer
- [ ] User email in footer (so client knows who sent it)
- [ ] Future: Accept user logo upload + custom colors

---

## 💳 SECTION 4: STRIPE PAYMENT INTEGRATION

### 4.1 Stripe Account Setup
**Prerequisites:**
- [ ] Stripe account already created (get from Brian)
- [ ] Test keys available (pk_test_... and sk_test_...)
- [ ] Store keys in Base44 Environment Variables:
  - `STRIPE_PUBLIC_KEY` (frontend, safe to expose)
  - `STRIPE_SECRET_KEY` (backend only, never expose)

**Tasks:**
- [ ] Confirm Stripe test keys are in Base44 dashboard
- [ ] Create Stripe product in dashboard: "Recipe PDF Export" (fixed price: $X)
- [ ] Test keys verified

---

### 4.2 Stripe Checkout Integration
**User Story:** Chef exports PDF, clicks "Get PDF", pays, receives PDF

**Pricing Model (decide with Brian):**
- [ ] Option A: Free tier (limited exports) + paid tier ($X per export)
- [ ] Option B: All exports paid ($X per PDF)
- [ ] Option C: Subscription ($Y/month, unlimited exports)

**For Phase 2, implement:** Option B (simplest)

**Checkout Flow:**
1. User on recipe detail page
2. Click "Export & Download PDF" button
3. Show modal: "Recipe PDF - $X"
4. Stripe Elements form for card input
5. User enters card details
6. Click "Pay $X"
7. Backend calls Stripe API to create payment intent
8. If payment succeeds:
   - Generate + serve PDF to user
   - Store payment record in database
   - Show success toast
9. If payment fails:
   - Show error message
   - Allow retry

**Files to create/modify:**
- [ ] `components/StripeCheckout.jsx` (Stripe Elements form)
- [ ] `pages/RecipeDetail.jsx` (add checkout button)
- [ ] `utils/stripe.js` (Stripe API calls)
- [ ] Backend API endpoints:
  - `POST /api/payments/create-intent` (create payment intent)
  - `POST /api/payments/confirm` (confirm payment)

**Implementation Details:**
```javascript
// Frontend: Load Stripe
import { loadStripe } from '@stripe/stripe-js';
const stripe = await loadStripe(STRIPE_PUBLIC_KEY);

// Backend: Create payment intent
const paymentIntent = await stripe.paymentIntents.create({
  amount: 500, // $5.00 in cents
  currency: 'usd',
  metadata: { recipe_id: recipeId, user_id: userId }
});

// Frontend: Confirm payment
const result = await stripe.confirmCardPayment(clientSecret, {
  payment_method: { card: cardElement, billing_details: {...} }
});
```

---

### 4.3 Webhook Listeners
**Purpose:** Listen for Stripe events (payment success/failure) and update database

**Events to listen for:**
- `payment_intent.succeeded` → Mark payment as completed, generate PDF
- `payment_intent.payment_failed` → Mark payment as failed, notify user
- `charge.refunded` → Handle refunds (future)

**Setup:**
- [ ] Create Stripe webhook endpoint in Base44 (e.g., `/webhooks/stripe`)
- [ ] Add webhook URL to Stripe dashboard: `https://your-app.base44.app/webhooks/stripe`
- [ ] Sign webhook payloads (verify Stripe signature)
- [ ] Log all webhook events

**Database Schema:**
```
payments {
  id: uuid (primary key)
  user_id: uuid (foreign key)
  recipe_id: uuid (foreign key)
  stripe_payment_intent_id: string
  amount: integer (cents)
  currency: string (usd)
  status: string (pending, succeeded, failed)
  created_at: timestamp
  updated_at: timestamp
}
```

**Files to create/modify:**
- [ ] `api/webhooks/stripe.js` (webhook handler)
- [ ] Database migration for payments table
- [ ] Signature verification (use `stripe.webhooks.constructEvent`)

---

### 4.4 Receipt Email After Payment
**User Story:** After successful payment, chef receives receipt email

**Email Content:**
- Payment confirmation
- Recipe name + cost breakdown
- Amount charged
- Stripe receipt link
- Thank you message
- Support contact info

**Implementation:**
- [ ] On `payment_intent.succeeded` webhook event:
  - [ ] Fetch user email
  - [ ] Fetch recipe details
  - [ ] Generate receipt email (HTML template)
  - [ ] Send via email service (SendGrid, Resend, etc. - coordinate with Base44)

**Files to create/modify:**
- [ ] `emails/PaymentReceipt.jsx` (email template)
- [ ] `utils/email.js` (send email logic)
- [ ] Webhook handler (add email send step)

---

### 4.5 Payment History in User Dashboard
**User Story:** Chef can see all past exports/payments

**Display:**
- [ ] Dashboard page showing:
  - List of all past payments
  - Date, recipe name, amount, status
  - Link to re-download PDF (cache PDFs for 30 days)
  - Filter by date range

**Table Columns:**
- Date
- Recipe Name
- Amount
- Status (Succeeded, Failed, Refunded)
- Actions (Download PDF, View Receipt)

**Files to create/modify:**
- [ ] `pages/Dashboard.jsx` (add payments section)
- [ ] `components/PaymentHistory.jsx` (table)
- [ ] API endpoint: `GET /api/payments` (list user's payments)
- [ ] PDF caching logic (store generated PDFs temporarily)

---

## ✅ ACCEPTANCE CRITERIA

**Phase 2 is complete when:**

- [ ] Dark mode toggle works + persists
- [ ] App looks polished (animations, colors, empty states)
- [ ] Mobile responsiveness tested on real devices
- [ ] User can create recipe with ingredients
- [ ] Costs auto-calculate (total + per serving)
- [ ] User can export recipe as PDF
- [ ] PDF looks professional + includes costs
- [ ] User can pay for PDF via Stripe (test mode)
- [ ] Receipt email sent after payment
- [ ] Payment history visible in dashboard
- [ ] All forms validated + show helpful errors
- [ ] Loading skeletons show instead of spinners
- [ ] No console errors or warnings
- [ ] Responsive on iPhone, iPad, Android
- [ ] User flow: Create recipe → Export PDF → Pay → Get PDF ✅ COMPLETE

---

## 📊 TIER 2 TASK BREAKDOWN

**Estimated Time:**

| Task | Effort | Days |
|------|--------|------|
| UI Polish (dark mode, animations, empty states, skeletons) | Medium | 2-3 |
| Recipe CRUD (create, edit, delete, list) | Medium | 2 |
| Ingredient management + cost calculations | Medium | 2 |
| PDF export + branding | Medium | 1-2 |
| Stripe integration + webhooks + email | High | 2-3 |
| Mobile responsiveness + testing | Low | 1 |
| **TOTAL** | **High** | **10-12** |

**Suggested Order:**
1. Days 1-3: UI Polish (quick wins, big visual impact)
2. Days 4-6: Recipe + Ingredient features (core functionality)
3. Days 7-9: PDF export
4. Days 10-12: Stripe + Payment flow
5. Days 13-14: Mobile testing + fixes

---

## 🔗 RELATED RESOURCES

- Stripe Docs: https://stripe.com/docs/payments
- jsPDF: https://github.com/parallax/jsPDF
- html2canvas: https://html2canvas.hertzen.com/
- next-themes: https://github.com/pacocoursey/next-themes
- Framer Motion: https://www.framer.com/motion/

---

## ❓ QUESTIONS FOR BRIAN

Before Base44 starts:

1. **Pricing:** How much should each PDF export cost? ($1? $2? $5?)
2. **Markup Default:** Should we default to 40% markup, or let user choose?
3. **Email Service:** Which email provider should we use? (SendGrid, Resend, etc.)
4. **Stripe Redirect:** After successful payment, should we auto-download PDF or show confirmation page?
5. **PDF Caching:** How long should we keep generated PDFs? (24 hours? 7 days? Permanently?)

---

**Start Date:** [TODAY]  
**Target Completion:** 10-14 days  
**Status:** Ready for Base44 to begin 🚀
