<div align="center">
<img width="1200" height="475" alt="BudgetViz Banner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />

# 🇵🇬 BudgetViz: PNG National Budget 2027 (with 2026)
**An interactive guide to Papua New Guinea's 2027 National Budget, "En Route to Economic Empowerment", the first budget to forecast a surplus since 2010.**
</div>

## Purpose
BudgetViz bridges the gap between the budget papers and public understanding. It shows where the money comes from, where it goes, what reaches each province and what changes for households and business, for the 2027 Budget with the 2026 Budget alongside.

## What's in it
- **Year switch (2026 / 2027)** in the header, remembered between visits. Figures tween to the new year instead of reloading.
- **In brief** (the landing page, written for everyone): what the budget means for each person, the budget as coins out of every K100, a card for each essential service (education, health, police, roads, water and power, farming, help with living costs, district funding) with per-person amounts and what it pays for, where the money comes from, whether the government is living within its means, and budget words in plain language.
- **Overview**: the fiscal balance from the 2025 deficit to the 2027 surplus, headline KPIs, a **Sankey chart** of how revenue flows through the budget to spending by type or by sector (with borrowing in deficit years and the surplus in 2027), six things to know, and the forecast's assumptions.
- **Revenue**: every Treasury revenue line, with the comparison year marked on each bar.
- **Spending**: Treasury Table 22 sectors (recurrent vs capital), Table 7 economic classification, and the named 2027 priorities. In 2026 mode it shows the dashboard's earlier sector detail with program drill-down.
- **Provinces**: a self-contained SVG map of all 22 provinces coloured by 2027 national transfers, per-person transfers, function grants or GST share, with a ranked list and a breakdown for each province.
- **What changes in 2027**: tax and cost-of-living measures, filterable by who they affect.
- **Data explorer**: every figure in the app, searchable and sortable, with CSV copy and download.
- **Source tags** on every figure: *Treasury* (printed in the papers), *Derived* (computed from printed totals so charts add up) or *Earlier estimate* (carried over from the 2026 edition).
- Keyboard shortcuts (1–7 views, Y year, / search), shareable `#view` URLs, dark mode, reduced-motion support and a phone layout with bottom navigation.

See **[DESIGN_SYSTEM.md](DESIGN_SYSTEM.md)** for the audit, tokens, motion spec and component guide.

## Tech Stack
- **Frontend**: React 19, TypeScript, Vite
- **Styling**: design tokens as CSS custom properties (`styles/tokens.css`), no CSS framework
- **Charts & map**: hand-built SVG/HTML with CSS transitions; province shapes pre-projected by `tools/makeShapes.mjs` (no map library or tile server)
- **Icons**: Lucide React
- **AI**: Google Gemini assistant (`services/geminiService.ts`), briefed with the 2027 figures

## Data Sources
- **PNG Department of Treasury**: 2027 National Budget, Volume 1: Tables 1, 6, 7, 22, 33 and Appendix 1 (provincial grants). All 2027 figures are in `data/budget2027.ts`, with the table each comes from.
- **KPMG PNG** and **PwC PNG**: 2027 Budget summaries, used to cross-check figures and for the 2028 projection.
- **NSO national accounts**: GDP for 2023–2025 (K136.5bn in 2025), used for GDP per person and to size the budget against the economy. Budget-year % of GDP ratios use Treasury's GDP forecast, since NSO measures past years only.
- **NSO 2024 National Population Census** (final figures, October 2025): national and provincial population for all per-person figures.
- **Earlier edition data** (`constants.ts`): the 2024–2026 sector, province and district estimates from the 2026 version of this dashboard. They are tagged *Earlier estimate* in the app because they do not reconcile to Treasury tables.
- **Province boundaries**: geoBoundaries PNG ADM1 (CC BY 4.0).

To regenerate the map shapes: `node tools/makeShapes.mjs <simplified.geojson> data/provinceShapes.ts`.

## Running Locally

**Prerequisites:**  Node.js (v18+)

1. **Clone the repository**:
   ```bash
   git clone [repository-url]
   cd budgetviz
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment**:
   Create a `.env` file or set the following variable:
   - `GEMINI_API_KEY`: your Google AI Studio API key (only needed for the AI assistant).

4. **Start the development server**:
   ```bash
   npm run dev
   ```

---
*Disclaimer: This dashboard is a visualization tool based on publicly available strategy papers and is not an official government publication.*
