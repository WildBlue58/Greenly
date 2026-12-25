# Greenly UI/UX Redesign — Botanical Atelier

## Product intent

Greenly is a personal plant-care companion. The first screen should answer three
questions in under five seconds: how my plants are doing, what needs attention
today, and where I go next.

## Reference direction

- **Information hierarchy:** plant-care dashboards and onboarding flows on
  [Mobbin](https://mobbin.com) — today's tasks and plant health come before
  secondary navigation.
- **Component structure:** [shadcn/ui](https://ui.shadcn.com) cards, badges and
  dialog primitives, adapted to Greenly's existing React Vant stack.
- **Editorial composition:** [Tailark](https://tailark.com) feature sections —
  oversized serif statements, restrained supporting copy, one clear primary CTA.
- **Empty and status states:** [Refero](https://refero.design) — plant health
  states use icon + label + action instead of color alone.

## Visual language

- **Atmosphere:** a warm botanical field notebook rather than a generic green
  wellness gradient.
- **Palette:** parchment `#F4EFE3`, forest ink `#18392D`, moss `#3F7258`,
  lime accent `#C8E06A`, terracotta `#C96E4B`, surface `#FFFDF8`.
- **Typography:** editorial serif display headings with a clean sans-serif UI
  face; generous line-height and tabular numerals for health metrics.
- **Shape:** asymmetric rounded panels, thin moss-tinted borders, almost no
  drop shadow; depth comes from overlap and surface contrast.
- **Motion:** subtle lift and reveal only; respect `prefers-reduced-motion`.

## Layout

- Desktop: 1200px shell, hero split into narrative and plant specimen, a compact
  health strip rather than a grid of hero-metric cards, then a 2-column
  plants/tasks area.
- Mobile: single column, compact hero, two-row health strip, fixed bottom
  navigation replaced by a custom accessible dock.
- Minimum touch target: 44px.

## Avoid

- Purple/blue gradients, emoji-led decoration, glassmorphism on every card,
  rainbow stat numbers, decorative underlines under every section heading, and
  multiple competing calls to action.
