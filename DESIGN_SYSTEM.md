# BudgetViz design system

Version 2.0 (2027 Budget redesign). Tokens live in `styles/tokens.css`; component styles in `styles/app.css`.
Components and views never hard-code a colour, size, radius, shadow or duration: they reference tokens.

---

## 1. Audit of the 2026 interface

**Components reviewed:** 5 (Dashboard, ComparisonView, DataExplorer, ProvincialMap, App shell) · **Issues found:** 11 · **Score:** 46/100

### Naming consistency
| Issue | Where | Standard adopted |
|---|---|---|
| Same idea, different words: "Executive Summary", "Overview", "Dashboard" | App header vs nav | One name per view, used in nav, title and URL hash (`#overview`) |
| "Projection" used for the 2026 budget estimate | types, Comparison | Treasury's own terms: Actual, Budget, Supplementary, Projection |
| Sector, agency and project all typed `Agency` | constants | New data keeps official groupings (Tax / Non-tax / Grants; Operational / Capital) |

### Token coverage
| Category | Defined | Hard-coded values found |
|---|---|---|
| Colours | 0 | 39 hex literals (28 unique) plus 62 Tailwind colour classes across 9 hue families |
| Type | 0 | 8 sizes incl. off-scale `text-[10px]`, `text-[11px]` (below 13px legibility floor) |
| Spacing | Tailwind default | 23 arbitrary px values |
| Radius | 0 | 5 radius variants used interchangeably |
| Motion | 0 | Library defaults only; no reduced-motion handling |

### Component completeness
| Component | States | Variants | Accessibility | Score |
|---|---|---|---|---|
| Nav item | active only | 1 | no `aria-current` | 4/10 |
| KPI card | static | 1 | no live region | 5/10 |
| Pie chart (×6) | hover | 1 | colour-only identity, no table view | 3/10 |
| Data table | sort | 1 | no `aria-sort` | 5/10 |
| Leaflet map | hover/click | 1 | mouse only; tiles from 3rd-party CDN | 3/10 |

### Priority actions (all done in v2)
1. Replace pies with ranked bar lists: magnitude is the job, and bars compare it accurately.
2. Introduce tokens for colour, type, space, radius, shadow and **motion**; add dark mode and reduced motion.
3. Make every interactive mark keyboard-reachable with a visible focus ring; 44px targets.
4. Label every figure with its source (Treasury / Derived / Earlier estimate).
5. Replace the tile-based map with a self-contained SVG choropleth.

**After v2:** 0 hex literals in components or views; 48 ARIA attributes (was 0).

---

## 2. Tokens

### Colour
The palette comes from the PNG flag: **red** leads, **gold** is the single sharp accent, **black** anchors.

| Token | Light | Dark | Use |
|---|---|---|---|
| `--c-brand` | `#c8102e` | `#e2364d` | Header band, selected-year bars, primary button |
| `--c-gold` | `#f2b705` | `#f5c33b` | Surplus, "New in 2027", highlights. Never text on white |
| `--c-night` | `#17151a` | — | Footer band, tooltips |
| `--c-bg` / `--c-surface` | `#ffffff` | `#121113` / `#1a181b` | Page and card ground |
| `--c-surface-2` | `#f6f4f2` | `#232025` | Wells, hover rows |
| `--c-ink` / `--c-ink-2` / `--c-ink-3` | `#17151a` / `#5d5960` / `#77727a` | `#f2eff0` / `#b2adb4` / `#9a95a0` | Text, 3 steps only |
| `--c-line` / `--c-line-strong` | `#e8e4e1` / `#c9c3bf` | `#2f2c31` / `#4a464d` | Hairlines / baselines, inputs |
| `--c-up` / `--c-down` | `#0a6e1f` / `#b3261e` | `#5fd17a` / `#ff8a80` | Delta text, always with an arrow icon |
| `--c-flow-3` | `#0b7a75` | `#3fb8b0` | Third flow group in the Sankey (transfers to provinces) |
| `--cat-1…7` | `#257de0` `#f47230` `#00b894` `#f2a600` `#ee7fac` `#008a17` `#6a4ce2` | dark steps of the same hues | Essential services on the Brief page, in this fixed (colour-blind-safe) order |
| `--cat-n1…n3` | greys | greys | Non-service spending on the Brief page |
| `--seq-1…5` | pink → deep red | dark → bright red | Map choropleth (one hue, sequential) |

**Data colour rules**
- One series → one colour (`--c-bar`). Rank is shown by length, never by hue.
- Comparison year → a black tick (`.bar-prev`), not a second colour, so the chart works in greyscale and for colour-blind readers.
- Deficit = brand red below the zero line; surplus = gold above it; projections hatched.
- Status colours (`--c-up`, `--c-down`) are reserved for change and always carry an icon and a sign.

### Type
| Token | Value | Use |
|---|---|---|
| `--font-display` | Archivo 650/750 | Titles, KPI figures |
| `--font-body` | Inter 400–700 | Everything else |
| `--fs-hero` | clamp(40px, 6.2vw, 76px) | One per page, the finding |
| `--fs-2xl` | clamp(32px, 4.4vw, 48px) | View titles |
| `--fs-xl` / `--fs-lg` / `--fs-md` | 30 / 22 / 18px | Section, card, lede |
| `--fs-base` / `--fs-sm` / `--fs-xs` | 16 / 14 / 13px | Body, labels, captions. Nothing below 13px |

Titles state the finding ("Education doubles to K4.7bn…"), not the topic. Labels in sentence case. Numbers in tables use tabular figures.

### Space, shape, elevation
- Space: 4px base, `--sp-1` (4) … `--sp-10` (72). Gutter `--gutter` is fluid 16–40px; content max 1240px.
- Radius: `--r-sm` 6 (bars, inputs) · `--r-md` 10 (buttons, notes) · `--r-lg` 16 (cards) · `--r-pill`.
- Shadow: `--sh-1` (thumb), `--sh-2` (tooltip), `--sh-3` (toast). Cards use hairlines, not shadows.

### Motion
| Token | Value | Use |
|---|---|---|
| `--dur-1` | 120ms | Hover, press feedback |
| `--dur-2` | 220ms | Toggles, popovers, tooltips |
| `--dur-3` | 480ms | View enter (rise + fade), tab underline, year-switch thumb |
| `--dur-4` | 900ms | Data: bar growth, bar morph on year change, map fills |
| `--dur-count` | 1100ms | KPI count-up / tween (`useTween`) |
| `--stagger` | 45ms | Delay per item in a list (`--i` index) |
| `--ease-out` | cubic-bezier(.22,1,.36,1) | Default for anything entering or growing |
| `--ease-spring` | cubic-bezier(.34,1.4,.64,1) | Year-switch thumb only |

**Choreography**
1. View enter: eyebrow → title → lede → content rise 14px and fade, staggered by `--stagger`.
2. Data enter: bars grow from zero (`useMounted`), the balance chart's columns grow from the zero line left to right, values fade in after their bar.
3. Year switch: thumb springs across; KPI numbers **tween from the old value to the new** rather than restarting; bars and map fills morph in place.
4. The Sankey's bands sweep in left to right (`--dur-4` × 1.6); switching year or view morphs the bands in place.
5. The 2027 surplus bar pulses a gold ring twice after it lands, the one celebratory moment.
6. `prefers-reduced-motion`: every duration is 0 and the count-up jumps to its value.

---

## 3. Components

| Component | File | Variants | States | Accessibility |
|---|---|---|---|---|
| **YearSwitch** | `App.tsx` | — | 2026 / 2027 pressed | `role=group`, `aria-pressed`, key **Y** |
| **Tabs** | `App.tsx` | top bar (≥721px) · bottom bar (phones) | current, hover, focus | `aria-current=page`, keys **1–6**, hash URLs |
| **Kpi** | `components/ui.tsx` | default · `brand` · `gold` rule | count-up | real value in `.sr-only`, `aria-live` region |
| **Delta** | `components/ui.tsx` | `good=up/down/none` | up · down · flat | arrow icon + signed text, never colour alone |
| **SourceTag** | `components/ui.tsx` | official · derived · legacy · new | — | `title` explains the source |
| **InfoTip** | `components/ui.tsx` | glossary term or custom text | closed · open | `role=tooltip`, opens on hover/focus/click, **Esc** closes |
| **BarList** | `components/ui.tsx` | plain · with comparison tick · two-part split · expandable | hover, expanded | rows are buttons when expandable, `aria-expanded` |
| **Strip** | `components/ui.tsx` | 2–5 parts | — | `role=img` with spoken shares |
| **BalanceChart** | `components/BalanceChart.tsx` | highlight year | hover/focus per column | each column focusable with a spoken label |
| **ProvinceMap** | `components/ProvinceMap.tsx` | measure: transfers · per person · function grants · GST | hover, selected, partial (hatched) | provinces focusable, Enter selects, ranked list as alternative |
| **Sankey** | `components/Sankey.tsx` | spending by type · by sector (2027) | hover/focus traces one flow, others fade | bands and nodes focusable with spoken values; "Show as table" alternative; scrolls sideways below 760px |
| **CoinGrid** | `views/Brief.tsx` | 100 coins = K100 | hover a category to light its coins; legend buttons jump to the matching card | `role=img` with every share spoken; legend items are buttons |
| **EssentialCard** | `views/Brief.tsx` | accent colour per service | — | heading, total, per-person figure and change in words |
| **Per100Row** | `views/Brief.tsx` | — | coins pop in | the number is text; coins are decorative |
| **Toast** | `components/ui.tsx` | — | — | `role=status` |

### Do / don't
| Do | Don't |
|---|---|
| Put the finding in the title and the figure in the bar | Use a pie for more than three parts |
| Tag every derived or carried-over number | Mix Treasury and earlier-estimate figures in one chart |
| Tween numbers on year change | Restart animations from zero on every interaction |
| Use gold once per view | Use gold for body text or as a series colour |

### Adding a component
Use existing tokens; if a new value is needed, add a token first. Give it focus, hover and reduced-motion states, a 44px target, and a text alternative for any graphic.

---

## 4. Writing for everyone

The audience is everyone: students, parents and people with no finance background. The **In brief** page is the default landing page and follows these rules; the detailed pages keep Treasury's terms but explain them with info tips.

1. **Lead with a number people can hold.** Per person, per day or per week, using the 2024 Census population (10,185,363), and say so on the page.
2. **Out of every K100.** Shares are shown as whole kina of K100, rounded so they add up to exactly 100.
3. **Everyday names.** "Schools & education", not "Education sector"; "Income tax paid by workers (PAYE)", not "PIT".
4. **Say what the money buys.** Every essential card lists named items from the budget papers with their amounts.
5. **Use comparisons, not judgements.** "Interest costs more than the whole health budget" is a fact; the page does not say whether that is good or bad.
6. **Explain every term once,** in the plain-language word list.
7. **Short sentences,** about 15 words; body text 17–18px on the In brief page.
