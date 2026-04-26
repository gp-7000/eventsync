# Design Brief

## Direction

Command Center Dark — productivity-first event management with mission-critical conflict alerting.

## Tone

Deep navy command-room aesthetic: authoritative, precise, with indigo accent cutting through the dark like a control panel.

## Differentiation

Conflict state makes cards actively warn you — pulsing red badges, warm-tinted card backgrounds, and a live conflict counter in the header that reacts instantly.

## Color Palette

| Token      | OKLCH          | Role                              |
| ---------- | -------------- | --------------------------------- |
| background | 0.118 0.022 258 | Deep navy base                   |
| foreground | 0.95 0.008 258  | Near-white text                  |
| card       | 0.16 0.025 258  | Elevated surface, slightly lighter|
| primary    | 0.56 0.22 264   | Indigo action color               |
| accent     | 0.56 0.22 264   | Indigo interactive states         |
| muted      | 0.22 0.025 258  | Subtle fills, disabled states     |

## Typography

- Display: General Sans — headings, labels, UI chrome
- Body: General Sans — paragraphs, form labels, card content
- Mono: JetBrains Mono — time values, stat numbers
- Scale: hero `text-3xl font-bold`, h2 `text-xl font-semibold`, label `text-xs font-semibold tracking-wider uppercase`, body `text-sm`

## Elevation & Depth

Three layers: background (navy), card (slight uplift + border), popover/modal (elevated shadow-modal) — no flat surfaces, everything has intentional depth.

## Structural Zones

| Zone    | Background     | Border        | Notes                          |
| ------- | -------------- | ------------- | ------------------------------ |
| Header  | bg-card        | border-b      | Sticky, elevated stat row      |
| Content | bg-background  | —             | Cards float on dark navy field |
| Footer  | bg-muted/40    | border-t      | Branding, stays minimal        |

## Spacing & Rhythm

Generous section padding (py-8 px-4/px-6), compact card internals (p-4), 4-unit gaps between cards.

## Component Patterns

- Buttons: rounded-lg, primary/secondary/destructive variants, hover scale-[1.02] transition
- Cards: rounded-xl, bg-card, border, shadow-subtle, hover:shadow-elevated
- Badges: rounded-full, compact text-xs px-2 py-0.5, color-coded by semantic state

## Motion

- Entrance: fadeInUp 0.35s per card with staggered delay (index * 50ms)
- Hover: transition-smooth on cards, scale(1.01) lift
- Decorative: conflictPulse 1.8s infinite on conflict badges, highlightNew on newly added cards

## Constraints

- NEVER use raw color hex values in Tailwind classes — semantic tokens only
- Time values displayed in 12-hour format with AM/PM; stored in 24-hour internally
- No external dependencies — all data in React state, no localStorage

## Signature Detail

Conflict badges pulse autonomously in real-time — a heartbeat that refuses to let you ignore scheduling problems.
