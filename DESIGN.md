# Design Brief — EventSync

**Purpose & Tone**: Smart event scheduling platform. Calm, professional, authoritative. Users in states of planning urgency need instant conflict clarity. Refined minimalism over decoration.

**Differentiation**: Conflict detection gets visual prominence without sensationalism — red warning badges pulse subtly, conflicted cards highlight with warm background tone. Clean, trustworthy, fast to scan.

## Palette (OKLCH)

| Token | Light | Dark | Usage |
| --- | --- | --- | --- |
| background | 0.105 0 0 | 0.105 0 0 | Deep navy foundation (#0f172a equiv) |
| foreground | 0.95 0 0 | 0.95 0 0 | High-contrast text |
| card | 0.15 0 0 | 0.15 0 0 | Event cards, white-adjacent on dark |
| primary | 0.58 0.18 264 | 0.58 0.18 264 | Indigo accent (#6366f1 equiv) — buttons, focus rings |
| accent | 0.58 0.18 264 | 0.58 0.18 264 | Interactive highlights |
| destructive | 0.65 0.19 22 | 0.65 0.19 22 | Conflict warnings, red badges |
| success | 0.65 0.18 142 | 0.65 0.18 142 | Clear status badges, green |
| muted | 0.22 0 0 | 0.22 0 0 | Secondary UI, disabled states |
| border | 0.25 0 0 | 0.25 0 0 | Subtle dividers |

## Typography

| Scale | Family | Weight | Purpose |
| --- | --- | --- | --- |
| Display (32–48px) | Fraunces (serif) | 600–700 | Header, modal titles |
| Body (16px) | DM Sans (sans) | 400 | Content, event details |
| Caption (12–14px) | DM Sans (sans) | 400 | Metadata, time ranges, badges |

## Elevation & Depth

| Level | Shadow | Usage |
| --- | --- | --- |
| Card | `shadow-card` (2px blur, 8px spread) | Event cards, modals |
| Elevated | `shadow-elevated` (8px blur, 24px spread) | Active modals, hover states |
| Subtle | None | Flat backgrounds |

## Structural Zones

| Zone | Treatment | Notes |
| --- | --- | --- |
| Header | `bg-card` + `border-b border-border` | Calendar icon, app name, stats row |
| Content (events list) | `bg-background` + grid layout | 2-col desktop, 1-col mobile, fade-in-up entrance |
| Conflict cards | `bg-red-50 dark:bg-red-900/10` + destructive badge | Warm highlight, red warning icon |
| Form section | `bg-card` + `shadow-card` | Bottom section, clear separation |
| Modal backdrop | `bg-black/50` + blur | Semi-transparent overlay |
| Modal card | `bg-card` + `shadow-elevated` | Centered, max-width 480px |

## Component Patterns

- **Event Cards**: Left border (event color), title (bold), time range (caption), location (icon + text), duration, conflict badge (pill with icon)
- **Conflict Badge**: Red destructive color + pulse-subtle animation. If clear: green success badge with checkmark
- **Buttons**: Primary (indigo bg, white text, rounded-md), Secondary (outlined, border-border)
- **Form Inputs**: `bg-input` (`0.25 0 0`), `border-border`, focus ring on `ring` (indigo)
- **Dropdowns & Selects**: Card-style, arrow icon, clear affordance
- **Legend**: Green dot + "No conflict" | Red dot + "Conflict" (inline, caption text)

## Motion

| Element | Animation | Duration | Easing | Trigger |
| --- | --- | --- | --- | --- |
| Event card entrance | `fade-in-up` | 500ms | cubic-bezier(0.16, 1, 0.3, 1) | List re-render |
| Conflict badge | `pulse-subtle` | 2s | cubic-bezier(0.4, 0, 0.6, 1) | Infinite loop |
| Modal open/close | `transition-smooth` (opacity, scale) | 300ms | cubic-bezier(0.4, 0, 0.2, 1) | User action |
| Card hover | `transition-smooth` (shadow, bg) | 300ms | cubic-bezier(0.4, 0, 0.2, 1) | Hover |

## Spacing & Rhythm

- **Gap**: 16px (grid, flex layouts)
- **Padding**: Cards 20px, sections 24px, header 16px
- **Margin**: Sections 32px vertical, 24px horizontal
- **Density**: Comfortable, not cramped — breathing room around cards

## Constraints

- No gradients, no glow effects, no neon shadows
- All colors OKLCH via CSS variables
- Max 2 font families (Fraunces + DM Sans)
- No arbitrary color classes (`bg-[#abc]`)
- Dark mode only (user preference: deep navy theme)

## Signature Detail

Pulse animation on conflict badges — subtle, professional, draws attention without panic. Combined with warm background tone on conflicted cards, creates a "heads-up, no drama" messaging. Smooth card entrance (fadeInUp) on list re-render reinforces dynamic interaction model.
