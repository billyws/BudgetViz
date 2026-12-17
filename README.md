<div align="center">
<img width="1200" height="475" alt="BudgetViz Banner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />

# BudgetViz: PNG National Budget 2027

An interactive guide to Papua New Guinea's 2027 National Budget, *En Route to Economic Empowerment*, with the 2026 Budget for comparison.

</div>

BudgetViz turns the Treasury budget papers into something anyone can read: where the money comes from, where it goes, what reaches each province and what changes for households and businesses.

## Features

The app has seven sections, each with its own shareable URL (`#brief`, `#overview` and so on):

| Section | What it shows |
| --- | --- |
| **In brief** | The landing page, in plain language: spending per person, the budget as coins out of every K100, and what each essential service costs and pays for. |
| **Overview** | The path from the 2025 deficit to the 2027 surplus, headline figures, a Sankey chart of how revenue flows to spending, and the forecast's assumptions. |
| **Revenue** | Every Treasury revenue line, with the comparison year marked on each bar. |
| **Spending** | Spending by sector (recurrent vs capital), by economic type, and the named 2027 priorities. |
| **Provinces** | A map of all 22 provinces, coloured by national transfers, per-person transfers, function grants or GST share. |
| **What changes in 2027** | Tax and cost-of-living measures, filterable by who they affect. |
| **Data explorer** | Every figure in the app, searchable and sortable, with CSV copy and download. |

Across the app:

- **Year switch** between 2027 and 2026, remembered between visits.
- **Source tags** on every figure: *Treasury* (printed in the budget papers), *Derived* (computed from printed totals so charts add up) or *Earlier estimate* (carried over from the 2026 edition, not reconciled to Treasury tables).
- **Keyboard shortcuts**: `1`–`7` switch sections, `Y` switches year, `/` searches the data.
- Dark mode that follows the system setting, reduced-motion support, and a bottom navigation bar on phones.

## Getting started

Requires Node.js 18 or later.

```bash
git clone https://github.com/billyws/BudgetViz.git
cd BudgetViz
npm install
npm run dev        # http://localhost:3000
```

To build and preview the production version:

```bash
npm run build
npm run preview
```

No API keys are needed to run the app.

### Docker

The Dockerfile builds the app and serves it with nginx on port 8080 (the Cloud Run default):

```bash
docker build -t budgetviz .
docker run -p 8080:8080 budgetviz
```

## Project structure

| Path | Contents |
| --- | --- |
| `views/` | One component per section |
| `components/` | Shared UI, the Sankey and balance charts, and the province map |
| `data/budget2027.ts` | All 2027 figures, each noting the Treasury table it comes from |
| `constants.ts` | 2024–2026 estimates from the earlier edition of this dashboard |
| `styles/` | Design tokens (`tokens.css`) and component styles (`app.css`) |
| `tools/makeShapes.mjs` | Script that generates the province map shapes |

The design system (tokens, motion and component guidelines) is documented in [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md).

### Regenerating the map shapes

The province outlines are pre-projected into SVG paths in `data/provinceShapes.ts`, so the app needs no map library or tile server. To regenerate them from a simplified geoBoundaries GeoJSON file:

```bash
npm install --no-save d3-geo
node tools/makeShapes.mjs <simplified.geojson> data/provinceShapes.ts
```

### AI assistant (not currently shown)

`components/ChatBot.tsx` and `services/geminiService.ts` contain a Google Gemini budget assistant that the app doesn't currently display. To work on it, put your key in `.env.local`, which is gitignored (a plain `.env` is not):

```bash
GEMINI_API_KEY=your-key
```

## Data sources

- **PNG Department of Treasury**, 2027 National Budget, Volume 1: Tables 1, 6, 7, 22 and 33, and Appendix 1 (provincial grants).
- **KPMG PNG** and **PwC PNG** 2027 Budget summaries: used to cross-check figures and for the 2028 projection.
- **National Statistical Office (NSO)**:
  - National accounts: GDP for 2023–2025, used for GDP per person. Budget-year shares of GDP use Treasury's forecast, since NSO measures past years only.
  - 2024 National Population Census (final figures, October 2025): population for all per-person figures.
- **Earlier edition** (`constants.ts`): 2024–2026 sector, province and district estimates, tagged *Earlier estimate* in the app.
- **Province boundaries**: geoBoundaries PNG ADM1 (CC BY 4.0).

---

*BudgetViz is an independent visualisation of public budget papers. It is not an official government publication.*
