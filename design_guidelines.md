# SaverFlow Design Guidelines

## Design Approach

**Reference-Based Approach**: Drawing inspiration from modern fintech leaders like Stripe (clean data visualization), Linear (refined typography and spacing), and Wise (friendly, approachable financial UI). The design emphasizes **calm clarity** with fluid, water-inspired motion metaphors.

**Core Principles**:
- Calm over complexity: Every element reduces cognitive load
- Flow over friction: Smooth transitions and natural information hierarchy  
- Trust through transparency: Clean data presentation builds confidence
- Human-first financial design: Warmth in a traditionally cold category

---

## Color Palette

### Light Mode
**Primary Brand**: 
- Main: 210 65% 60% (SaverFlow brand blue - bright and modern)
- Light: 210 60% 92% (subtle blue wash for backgrounds)
- Dark: 210 70% 50% (interactive states)

**Neutral Foundation**:
- Background: 0 0% 99% (near-white, soft on eyes)
- Surface: 0 0% 100% (pure white cards/panels)
- Text Primary: 215 25% 20% (warm charcoal, readable)
- Text Secondary: 215 15% 50% (muted for supporting text)
- Border: 215 20% 88% (subtle dividers)

**Semantic Colors**:
- Success/Positive: 145 65% 45% (growth green for savings)
- Warning: 35 90% 55% (attention orange for dips)
- Data Visualization: 210 65% 55%, 200 55% 50%, 220 60% 60% (harmonious blue spectrum matching brand)

### Dark Mode
**Primary Brand**:
- Main: 210 65% 65% (brighter SaverFlow blue for contrast)
- Background: 220 15% 12% (deep navy, not pure black)
- Surface: 220 13% 16% (elevated panels)
- Text Primary: 0 0% 95% (soft white)
- Text Secondary: 215 10% 65% (muted)

**Accent**: 
- Use sparingly - 180 55% 55% (calm teal) for CTAs and highlights only

---

## Typography

**Font Families** (Google Fonts):
- Primary: 'Inter' (400, 500, 600) - clean, modern sans for UI and body
- Display: 'Cal Sans' or 'Plus Jakarta Sans' (700) - friendly headlines with personality

**Type Scale**:
- Hero Headline: text-6xl/7xl, font-bold, tracking-tight (-0.02em)
- Section Headers: text-4xl/5xl, font-semibold
- Card Titles: text-xl/2xl, font-semibold
- Body: text-base/lg, font-normal
- Small/Meta: text-sm, text-secondary

**Line Heights**: Generous spacing - leading-relaxed for body, leading-tight for headlines

---

## Layout System

**Spacing Primitives**: Use Tailwind units of **2, 4, 8, 12, 16, 20, 24** for consistency
- Component padding: p-4 (mobile), p-8 (desktop)
- Section vertical: py-16 (mobile), py-24/py-32 (desktop)
- Card spacing: space-y-4 internally, gap-6/gap-8 in grids
- Container max-width: max-w-7xl with px-4/px-8

**Grid System**: 
- Feature cards: grid-cols-1 md:grid-cols-2 lg:grid-cols-3 with gap-8
- Hero/content splits: lg:grid-cols-2 for text + visual pairings

---

## Component Library

### Navigation
- Transparent header overlaying hero, transitions to solid white/dark on scroll
- Logo left, nav center, "Join Waitlist" CTA right
- Sticky positioning with subtle shadow on scroll
- Mobile: Hamburger menu, slide-in drawer

### Hero Section  
- **Layout**: Full-width with centered content, natural height (not forced 100vh)
- **Content**: Headline, subheadline, primary CTA, trust indicator ("Trusted by 10,000+ early savers")
- **Background**: Large hero image showing peaceful financial dashboard mockup or abstract flowing water visualization
- **CTA Button**: Large (px-8 py-4), primary color, prominent shadow

### Feature Cards
- White/surface background with subtle border
- Icon top-left (48px, primary color)
- Title (text-xl, semibold) + description (text-secondary)
- Hover: Subtle lift (shadow-lg), smooth transition
- 3-column grid on desktop, stacked mobile

### Timeline/Flow Visualization
- Vertical timeline with alternating left/right content
- Connecting line in primary color, nodes at each step
- Date labels, transaction amounts, category tags
- Smooth scroll-triggered reveals (fade + slide)

### Forecast Dashboard
- Card-based with chart area + key metrics sidebar
- Line charts using primary color palette for different forecasts
- Clear y-axis labels, gentle grid lines
- Toggle buttons for 30/60/90 day views

### Savings Suggestions  
- Card format with icon, suggestion text, and approve/dismiss actions
- Light background (primary-light in light mode)
- Inline amount highlights in semibold primary color
- Micro-interaction: Slide out on dismiss, confetti on approve

### Forms (Waitlist)
- Single-column, generous spacing between fields
- Input fields: border, rounded-lg, focus:ring-2 in primary color
- Label above input, helper text below
- Submit button: Full-width on mobile, inline on desktop
- Dark mode: Consistent background treatment on inputs

### Footer
- Multi-column (4 cols desktop, stacked mobile)
- Links, newsletter signup, social icons, trust badges
- Subtle top border, lighter background than main content
- Copyright, privacy links at bottom

---

## Visual Elements & Images

### Images
**Hero Image**: Large, panoramic screenshot of the SaverFlow dashboard showing a clean financial timeline with flowing data visualization. Should feel calm and organized, not overwhelming. Aspect ratio 16:9, positioned right or as full-width background with content overlay.

**Feature Section Images**: 
- "See Your Flow" - Timeline view mockup
- "Smart Forecasts" - Chart showing upward trajectory
- "Easy Saving" - Friendly notification card UI
Place strategically in alternating left/right layout with descriptive text

**Icons**: Use Heroicons (outline style) for consistency - consistent 24px size, primary color

### Animations
**Use Sparingly**:
- Scroll-triggered fades (opacity 0 → 1, translateY 20px → 0)
- Hover states: Subtle scale (1.02) and shadow changes
- Number counters for stats (animate on viewport entry)
- NO complex scroll-jacking or parallax effects

---

## Content-Specific Guidelines

### "How It Works" Section
- 3-step horizontal flow with numbered icons
- Brief title + description per step
- Connecting arrows between steps (desktop only)
- Background: Subtle gradient from primary-light to white

### "Why People Love SaverFlow"
- Large testimonial cards (2-column grid)
- Customer photo (circular, 64px) + name + quote
- Star rating or verification badge
- Rotate/carousel optional for mobile

### Final CTA Section
- Centered, bold headline with emotional pull
- Large button + supporting subtext
- Clean background with subtle pattern or gradient
- Optional: Small preview of app interface

---

## Accessibility & Responsive

- All text meets WCAG AA contrast ratios (4.5:1 minimum)
- Dark mode: Maintain contrast, soften harsh whites
- Touch targets minimum 44x44px
- Keyboard navigation: Visible focus states (ring-2, ring-offset-2)
- Mobile-first: Stack columns, increase touch spacing, readable 16px+ font sizes
- Form inputs: Dark mode gets surface background, not transparent

---

## Key Differentiators

**Fluid Motion**: Subtle wave/flow SVG patterns in backgrounds, smooth easing curves (ease-in-out)
**Data Confidence**: Charts feel precise yet approachable, not intimidating
**Emotional Warmth**: Rounded corners (rounded-xl/2xl), friendly copy, human photos
**Breathing Room**: Never cramped - generous whitespace between sections

This design creates a **calm, confident, and approachable** financial experience that feels distinctly modern while building trust through clarity.