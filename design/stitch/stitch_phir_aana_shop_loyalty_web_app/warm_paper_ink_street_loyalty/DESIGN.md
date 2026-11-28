---
name: Warm Paper & Ink Street Loyalty
colors:
  surface: '#fcf9f1'
  surface-dim: '#dcdad2'
  surface-bright: '#fcf9f1'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f6f3eb'
  surface-container: '#f1eee6'
  surface-container-high: '#ebe8e0'
  surface-container-highest: '#e5e2da'
  on-surface: '#1c1c17'
  on-surface-variant: '#45474c'
  inverse-surface: '#31312b'
  inverse-on-surface: '#f3f1e9'
  outline: '#75777d'
  outline-variant: '#c5c6cd'
  surface-tint: '#555f72'
  primary: '#000000'
  on-primary: '#ffffff'
  primary-container: '#121c2d'
  on-primary-container: '#7a8499'
  inverse-primary: '#bdc7de'
  secondary: '#865300'
  on-secondary: '#ffffff'
  secondary-container: '#fead44'
  on-secondary-container: '#6e4300'
  tertiary: '#000000'
  on-tertiary: '#ffffff'
  tertiary-container: '#00201b'
  on-tertiary-container: '#439182'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#d9e2fa'
  primary-fixed-dim: '#bdc7de'
  on-primary-fixed: '#121c2d'
  on-primary-fixed-variant: '#3d475a'
  secondary-fixed: '#ffddb9'
  secondary-fixed-dim: '#ffb963'
  on-secondary-fixed: '#2b1700'
  on-secondary-fixed-variant: '#663e00'
  tertiary-fixed: '#a3f1e0'
  tertiary-fixed-dim: '#88d5c5'
  on-tertiary-fixed: '#00201b'
  on-tertiary-fixed-variant: '#005046'
  background: '#fcf9f1'
  on-background: '#1c1c17'
  surface-variant: '#e5e2da'
typography:
  headline-lg:
    fontFamily: DM Sans
    fontSize: 34px
    fontWeight: '700'
    lineHeight: 42px
    letterSpacing: -0.5px
  headline-lg-mobile:
    fontFamily: DM Sans
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 36px
    letterSpacing: -0.3px
  headline-md:
    fontFamily: DM Sans
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 32px
    letterSpacing: -0.2px
  headline-sm:
    fontFamily: DM Sans
    fontSize: 20px
    fontWeight: '700'
    lineHeight: 28px
  title-md:
    fontFamily: DM Sans
    fontSize: 18px
    fontWeight: '700'
    lineHeight: 24px
  title-sm:
    fontFamily: DM Sans
    fontSize: 16px
    fontWeight: '700'
    lineHeight: 22px
  body-lg:
    fontFamily: DM Sans
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: DM Sans
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  body-md-medium:
    fontFamily: DM Sans
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
  label-tracked:
    fontFamily: DM Sans
    fontSize: 12px
    fontWeight: '700'
    lineHeight: 16px
    letterSpacing: 2px
  label-chip:
    fontFamily: DM Sans
    fontSize: 14px
    fontWeight: '700'
    lineHeight: 18px
  label-sm:
    fontFamily: DM Sans
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1rem
  gutter-desktop: 1.5rem
  margin: 1rem
  margin-tablet: 1.5rem
  margin-desktop: 2.5rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2rem
  space-2xl: 3rem
---

## Brand & Style

The design system embodies the tactile charm, warmth, and enduring connection of physical neighborhood commerce—reminiscent of hand-stamped loyalty punchcards, craft paper stationery, and deep block-printed ink. It rejects corporate sterility, neon palettes, glassmorphism, and synthetic gradients in favor of an organic, grounded, and human street-loyalty experience.

### Core Tenets
- **Tactile Paper & Block Ink:** Surfaces evoke heavy, textured natural paper stocks overlaid with crisp, decisive ink lines and block stamps.
- **Graphic Directness:** Visual weight is achieved through deliberate 2px structural borders and solid offset drop shadows rather than blurred atmospheric lighting.
- **Deliberate Accents:** Functional accents are strictly reserved for narrative roles: warm amber evokes physical wax stamps and earned rewards, while deep artisan teal signals geographic presence and systemic navigation.
- **Honest Simplicity:** No emoji, no simulated glass, no photorealistic stock imagery, and no blue tones under any circumstances. Illustrations favor linework, woodcut aesthetics, and authentic geometric stamps.

## Colors

The color palette is rooted in artisanal printmaking. Warm paper forms the spatial baseline, heavy ink grounds all textual and interactive anchors, while amber and teal provide targeted narrative emphasis. 

Blue is strictly forbidden across all tokens, states, charts, and illustrations.

### Palette Architecture
- **Surface Canvas (Warm Paper):** `#F7F4EC` serves as the canvas backdrop, setting an unbleached, archival foundation.
- **Card Surface:** `#FCFAF5`, elevated subtly against the paper canvas with defined structural linework.
- **Ink Primary:** `#101A2B`, applied to all headline copy, body text, primary button containers, and primary icons.
- **Stamp Amber:** `#F2A33A`, dedicated to punchcard stamps, active pin markers, high-value highlights, and progress increments.
- **Artisan Teal:** `#136B5E`, assigned to tracked uppercase category metadata, active location indicators ("You are here"), affirmative checkmarks, and active links.
- **Border & Rule:** `#DAD3C2`, a warm, unbleached gray used at a consistent 2px weight across borders and dividers.
- **Muted Ink:** `#4B5566`, utilized for secondary supportive labels, timestamps, and descriptive subtitles.
- **Error Red:** `#B3261E`, reserved strictly for validation failure states, critical warnings, and destructive confirmations.
- **Handle Neutral:** `#B9C2D0`, designated exclusively for bottom-sheet pull indicators.

## Typography

The typography relies entirely on **DM Sans** across three weights: Regular (400), Medium (500), and Bold (700). The typographic voice balances modern legibility with vintage editorial typesetting.

### Typographic Rules
- **Category & Eyebrow Metadata:** Always set in `label-tracked` (12px, Bold, uppercase, with 2px letter spacing) and colored in Artisan Teal (`#136B5E`).
- **Headlines:** Display titles command immediate visual priority using heavy ink (`#101A2B`) and tight letter-spacing to emulate traditional letterpress titling.
- **Numerics & Counters:** Reward counts, stamp numbers, and currency values must be set in Bold (700).
- **Body & Prose:** Maintain generous line-height on warm backgrounds to guarantee clear contrast without harshness.

## Layout & Spacing

Layouts follow a clean fluid grid calibrated for handheld discovery and physical counter interactions.

### Grid & Adaptation
- **Mobile (<768px):** Single-column layout with `margin: 1rem` (16px) and `gutter: 1rem` (16px). All key loyalty actions and merchant punchcards span full width.
- **Tablet (768px - 1024px):** 6-column grid with `margin: 1.5rem` (24px). Stamp cards and directory entries align to 2 or 3-column modules.
- **Desktop (>1024px):** Max container width capped at 1120px to preserve intimate mobile-first editorial hierarchy. 12-column grid with `margin: 2.5rem` (40px) and `gutter: 1.5rem` (24px).

### Spacing Principles
- Component gaps default to `space-md` (16px) for related form or stamp clusters.
- Visual breaks between thematic card groups use `space-xl` (32px).
- Internal card padding is strictly uniform at `1.25rem` to `1.5rem` to retain structural alignment with 2px borders.

## Elevation & Depth

This design system avoids blurry, low-contrast shadows and synthetic light sources. Depth is rendered purely through graphic layering, physical edge outlines, and hard offset drop shadows.

### Elevation Levels
- **Ground (Canvas):** Flat `#F7F4EC` baseline.
- **Level 1 (Cards & Modules):** Surface `#FCFAF5` enclosed in `2px solid #DAD3C2` with an offset solid shadow:
  `box-shadow: 4px 4px 0px rgba(16, 26, 43, 0.08);`
- **Level 2 (Interactive Floating & Modals):** Persistent `#FCFAF5` or `#101A2B` elevated with a pronounced mechanical drop:
  `box-shadow: 6px 6px 0px rgba(16, 26, 43, 0.14);`
- **Level 3 (Bottom Sheet Canvas):** Rises anchored from the bottom viewport edge. Utilizes a top radius of `28px` combined with a directional, soft upward anchor shadow:
  `box-shadow: 0px -8px 24px rgba(16, 26, 43, 0.06), 0px -1px 0px #DAD3C2;`
  Featuring a centered handle bar sized 36px wide by 4px high in `#B9C2D0` with a 2px radius.
- **Pressed / Active State:** When interactive cards or buttons are pressed, the offset shadow collapses to `0px 0px 0px` while the element translates dynamically by `2px 2px` to simulate a physical punch or click.

## Shapes

The shape system blends structured geometry with deliberate softness, referencing rounded punchcards, metal stamp rings, and pocket coupon books.

### Corner Radii Guidelines
- **Primary & Secondary Buttons:** Strictly `16px` border radius with a fixed `56px` touch height.
- **Chips & Filters:** Uniform `12px` border radius.
- **Content Cards & Stamp Slates:** `16px` border radius with uniform `2px solid #DAD3C2` structural borders.
- **Bottom Sheets:** `28px` radius applied solely to the top-left and top-right vertices (`28px 28px 0px 0px`).
- **Stamp Tokens:** Circular punch cavities must be true 1:1 ratio circles (`border-radius: 9999px`) inset with either dashed warm ink rules or solid `#F2A33A` fills.

## Components

### Buttons
- **Primary Button:** Height `56px`, corner radius `16px`. Background is Ink `#101A2B`, text is Cream `#FCFAF5` in DM Sans Bold (16px). Flat resting surface or `4px 4px 0px rgba(16, 26, 43, 0.12)` shadow. On active click, translate `2px 2px`.
- **Secondary Button:** Height `56px`, corner radius `16px`. Background is Card Paper `#FCFAF5`, outline is `2px solid #101A2B`, text is Ink `#101A2B` in DM Sans Bold (16px).
- **Amber Action Button (Reward Redemption):** Height `56px`, corner radius `16px`. Background `#F2A33A`, text `#101A2B` Bold, border `2px solid #101A2B`.

### Chips & Filter Pills
- Corner radius `12px`, height `36px` to `40px`, padding `0 16px`.
- **Default State:** Background `#FCFAF5`, border `2px solid #DAD3C2`, typography `14px Bold DM Sans` in Ink `#101A2B`.
- **Selected State:** Background Stamp Amber `#F2A33A`, border `2px solid #101A2B`, typography `14px Bold DM Sans` in Ink `#101A2B`.

### Loyalty Punchcards & Stamp Grids
- **Container:** Paper `#FCFAF5` background, `2px solid #DAD3C2` border, `16px` radius, `4px 4px 0px rgba(16, 26, 43, 0.08)` shadow.
- **Empty Stamp Cavity:** Symmetrical circle, `2px dashed #DAD3C2`, filled with `#F7F4EC`.
- **Collected Stamp:** Symmetrical circle, filled with Stamp Amber `#F2A33A`, border `2px solid #101A2B`, bearing an internal linework icon or stamp glyph in Ink `#101A2B`.
- **Milestone / Final Stamp:** Double concentric border in `#101A2B` with an animated or highlighted star/cup badge.

### Input Fields
- Height `56px`, corner radius `12px` or `16px`, background `#FCFAF5`, border `2px solid #DAD3C2`, text `#101A2B` (16px).
- **Focus State:** Border switches sharply to `2px solid #101A2B` with zero fuzzy glow. An optional `2px 2px 0px #101A2B` accent shadow reinforces physical presence.
- **Error State:** Border shifts to `2px solid #B3261E` with error helper text in `#B3261E`.

### Checkboxes & Radio Buttons
- **Checkbox:** `22px x 22px`, `4px` corner radius, `2px solid #101A2B` border. When checked: background `#136B5E` (Teal), with a crisp paper-white checkmark icon.
- **Radio Button:** `22px x 22px` circle with `2px solid #101A2B`. When selected: filled with a centered `10px` solid dot in Teal `#136B5E`.

### Bottom Sheets
- Top corner radius `28px 28px 0 0`, background `#FCFAF5`, top border `1px solid #DAD3C2`.
- Upward soft drop shadow: `0px -8px 24px rgba(16, 26, 43, 0.06)`.
- Handle indicator: Centered, dimensions `36px x 4px`, color `#B9C2D0`, radius `2px`, positioned `12px` below sheet apex.

### Status Indicators & Badges
- **"You Are Here" Marker:** Dual concentric ring; outer dot `16px` Teal `#136B5E` at 20% opacity, inner core `8px` solid Teal `#136B5E`.
- **Eyebrow Tags:** Inline uppercase tags using `label-tracked` font token, strict Teal `#136B5E` color, no background pill container needed.