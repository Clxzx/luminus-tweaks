# Design Brief

## Direction

Luminus Tweaks — a dark, precise Windows gaming-performance console that treats every optimization as a measured instrument reading.

## Tone

Industrial/utilitarian instrument panel — hardware-monitoring credibility over decoration, so users trust the numbers and commands they see.

## Differentiation

Every metric, command and count renders as a tabular monospace readout with a live status dot, so data feels instrumented and verified rather than decorative.

## Color Palette

| Token      | OKLCH            | Role                                    |
| ---------- | ---------------- | --------------------------------------- |
| background | 0.145 0.008 250  | Warm-neutral graphite console base      |
| foreground | 0.955 0.005 250  | Primary text, near-white                |
| card       | 0.185 0.01 250   | Raised tweak/panel surfaces             |
| primary    | 0.86 0.19 132    | Electric lime signal — actions, active  |
| accent     | 0.86 0.19 132    | Same signal, emphasis + focus ring      |
| muted      | 0.235 0.012 250  | Secondary surfaces, inactive states     |
| warning    | 0.82 0.15 78     | Moderate risk, cautions                 |
| success    | 0.82 0.16 148    | Applied/verified confirmations          |

## Typography

- Display: Space Grotesk — page titles, section headings, card titles (uppercase, tight tracking)
- Body: DM Sans — descriptions, labels, UI copy
- Mono: Geist Mono — all numbers, commands, registry snippets, metrics (tabular-nums)
- Scale: hero `text-4xl md:text-6xl font-bold tracking-tight`, h2 `text-2xl md:text-3xl font-semibold tracking-tight`, label `text-xs font-semibold tracking-widest uppercase text-muted-foreground`, body `text-sm md:text-base`

## Elevation & Depth

Flat layered surfaces separated by hairline borders; `shadow-subtle` on cards, `shadow-elevated` on popovers/menus, no glow — depth reads as stacked hardware panels, not floating glass.

## Structural Zones

| Zone    | Background                       | Border            | Notes                                        |
| ------- | -------------------------------- | ----------------- | -------------------------------------------- |
| Header  | `bg-card` + `shadow-subtle`      | `border-b`        | Logo, tier badge, activation counter, account |
| Sidebar | `bg-sidebar`                     | `border-r`        | Nav: Tweak Library, Device Scan, Speed Test, AI Assistant, Pricing |
| Content | `bg-background`                  | —                 | Alternate `bg-muted/30` section bands        |
| Footer  | `bg-muted/40`                    | `border-t`        | Demo-mode disclosure, legal, version         |

## Spacing & Rhythm

Generous section gaps (`space-y-8`), tight card internals (`p-4`/`p-5`, `gap-3`), 32px console-grid texture reserved for empty/scan states; density high in data areas, airy between sections.

## Component Patterns

- Buttons: 6px radius, primary = lime on graphite with dark text, hover brightens + `shadow-subtle`; secondary = muted surface with hairline border
- Cards: 6px radius, `bg-card`, hairline `border`, `shadow-subtle`; command block inset in `bg-background` mono surface
- Badges: small pills (`rounded-full`), uppercase `text-[10px]`; risk = safe(success)/moderate(warning)/advanced(destructive); lock badge names the unlocking tier

## Motion

- Entrance: `fade-in-up` 0.4s on cards/lists, staggered subtly
- Hover: `transition-smooth` 0.3s on color/border/shadow, no movement bounce
- Decorative: `pulse-dot` on live status dots, `scan-sweep` during device scan, `caret-blink` in AI chat

## Constraints

- Dark mode is primary; light mode is a tuned secondary, not an inversion
- Never fabricate a number — placeholders must read as "unavailable", not fake data
- Numbers and commands always use Geist Mono with tabular figures; no decorative color on data
- Do not design UI for executing commands on the user's machine or restore/export features

## Signature Detail

The monospace readout strip with pulsing status dots — every measured value (Mbps, ping, cores, activations) presented like a live hardware monitor.
