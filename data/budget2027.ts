/**
 * PNG 2027 NATIONAL BUDGET — official figures
 * ------------------------------------------------------------------
 * Theme: "En Route to Economic Empowerment". Presented December 2026.
 *
 * Primary source: PNG Department of Treasury, 2027 National Budget, Volume 1
 *   (Tables 1, 6, 7, 22, 33; Appendix 1 Tables 1.A, 1.B, 2).
 * Cross-checked against KPMG and PwC PNG 2027 budget summaries.
 *
 * All money values are Kina MILLION unless a field says otherwise.
 * Lines marked `derived: true` are not printed in the source; they are
 * computed from printed totals (e.g. "Other taxes" = Total taxes − itemised heads)
 * so that every chart adds up to the official total.
 */

export const TREASURY_2027_VOL1 =
  'https://www.treasury.gov.pg/wp-content/uploads/2026/12/2027-National-Budget-_-Volume-1.pdf';
export const KPMG_2027 =
  'https://assets.kpmg.com/content/dam/kpmgsites/pg/pdf/insights/national-budgets/2027/kpmg-png-national-budget-2027.pdf.coredownload.inline.pdf';
export const PWC_2027 =
  'https://www.pwc.com/pg/en/budget-commentary/assets/PNG%20Budget%202027%20Commentary%20.pdf';

/** Columns used throughout. 2026S = 2026 Supplementary Budget (Treasury's own 2027 comparator). */
export type Period = '2025A' | '2026B' | '2026S' | '2027B';
export const PERIODS: { key: Period; label: string; short: string }[] = [
  { key: '2025A', label: '2025 Actual', short: "'25 actual" },
  { key: '2026B', label: '2026 Budget', short: "'26 budget" },
  { key: '2026S', label: '2026 Supplementary', short: "'26 supp." },
  { key: '2027B', label: '2027 Budget', short: "'27 budget" },
];

export type Line = {
  id: string;
  name: string;
  group: string;
  values: Record<Period, number>;
  derived?: boolean;
  note?: string;
};

/* ---------------------------------------------------------------- Fiscal path */

export type FiscalYear = {
  key: string;
  label: string;
  kind: 'actual' | 'budget' | 'revised' | 'projection';
  revenue: number;
  expenditure: number;
  balance: number;
  balancePctGdp: number;
  debt: number;
  debtPctGdp: number;
  interest: number;
};

// Treasury Vol 1 Tables 6, 7, 33 and Table 1 (13-Year Fiscal Plan); 2028 from PwC reproduction of Table 1.
export const FISCAL_PATH: FiscalYear[] = [
  { key: '2025A', label: '2025', kind: 'actual', revenue: 23234.5, expenditure: 26115.1, balance: -2880.5, balancePctGdp: +(-2880.5 / 1365).toFixed(1), debt: 68462.4, debtPctGdp: +(68462.4 / 1365).toFixed(1), interest: 3403.4 }, // % of NSO 2025 GDP (K136.5bn)
  { key: '2026B', label: '2026', kind: 'budget', revenue: 29307.1, expenditure: 30915.2, balance: -1608.2, balancePctGdp: -1.1, debt: 66215.7, debtPctGdp: 45.5, interest: 3723.0 },
  { key: '2026S', label: '2026 rev.', kind: 'revised', revenue: 30637.8, expenditure: 32245.9, balance: -1608.1, balancePctGdp: -1.0, debt: 70070.5, debtPctGdp: 43.6, interest: 4023.0 },
  { key: '2027B', label: '2027', kind: 'budget', revenue: 33373.2, expenditure: 33123.2, balance: 250.0, balancePctGdp: 0.1, debt: 69820.6, debtPctGdp: 40.0, interest: 4003.0 },
  { key: '2028P', label: '2028', kind: 'projection', revenue: 33952.2, expenditure: 32376.9, balance: 1575.3, balancePctGdp: 0.8, debt: 68245.2, debtPctGdp: 36.7, interest: 3941.2 },
];

export const HEADLINE_2027 = {
  theme: 'En Route to Economic Empowerment',
  treasurer: 'Hon. Joseph Lelang',
  revenue: 33373.2,
  expenditure: 33123.2,
  surplus: 250.0,
  surplusPctGdp: 0.1,
  debt: 69820.6,
  debtPctGdp: 40.0,
  debtDomestic: 33317.6,
  debtExternal: 36503.0,
  nominalGdp: 174509.1,
  interest: 4003.0,
  realGrowth: 5.8,
  nonResourceGrowth: 6.6,
  inflation: 5.0,
  deficit2020PctGdp: 8.9,
  firstSurplusSince: 2010,
};

export const ASSUMPTIONS = [
  { label: 'Real GDP growth', unit: '%', y2026: 2.8, y2027: 5.8 },
  { label: 'Non-resource real growth', unit: '%', y2026: 4.1, y2027: 6.6 },
  { label: 'Average inflation', unit: '%', y2026: 5.2, y2027: 5.0 },
  { label: 'Gold', unit: 'US$/oz', y2026: 4300, y2027: 4500 },
  { label: 'Copper', unit: 'US$/t', y2026: 13500, y2027: 14000 },
  { label: 'Oil (Kutubu)', unit: 'US$/bbl', y2026: 95, y2027: 83 },
  { label: 'LNG', unit: 'US$/mmBtu', y2026: 15, y2027: 14 },
];

/* ---------------------------------------------------------------- Revenue (Table 6 + Tables 11–15) */

const v = (a: number, b: number, s: number, c: number): Record<Period, number> => ({ '2025A': a, '2026B': b, '2026S': s, '2027B': c });

export const REVENUE: Line[] = [
  { id: 'R-MPT', group: 'Tax', name: 'Mining & petroleum tax', values: v(3883.0, 4850.0, 7905.1, 8153.1) },
  { id: 'R-PIT', group: 'Tax', name: 'Personal income tax', values: v(4750.4, 4955.0, 5368.1, 5994.7) },
  { id: 'R-CIT', group: 'Tax', name: 'Company tax', values: v(3613.3, 4023.4, 3622.0, 4570.0) },
  { id: 'R-GST', group: 'Tax', name: 'GST (net)', values: v(3557.8, 3767.1, 3377.8, 4542.5) },
  { id: 'R-EXC', group: 'Tax', name: 'Excise duty', values: v(1328.7, 1467.4, 1467.4, 1634.1) },
  { id: 'R-IEX', group: 'Tax', name: 'Import excise', values: v(572.1, 608.3, 706.0, 748.7) },
  { id: 'R-IMP', group: 'Tax', name: 'Import duty', values: v(504.8, 546.4, 608.9, 646.9) },
  { id: 'R-DWT', group: 'Tax', name: 'Dividend withholding tax', values: v(548.5, 633.7, 500.1, 555.1) },
  { id: 'R-EXP', group: 'Tax', name: 'Export tax', values: v(280.0, 354.5, 248.2, 193.1) },
  { id: 'R-OTX', group: 'Tax', name: 'Other taxes', values: v(862.7, 934.8, 890.0, 945.8), derived: true, note: 'Total taxes less the itemised tax heads.' },
  { id: 'R-DIV', group: 'Non-tax', name: 'Dividends (SOEs & resource)', values: v(1209.8, 3100.0, 2214.8, 1700.0) },
  { id: 'R-NTRA', group: 'Non-tax', name: 'Revenue collected by NTRA agencies', values: v(509.0, 1300.0, 1130.0, 1469.2) },
  { id: 'R-ONT', group: 'Non-tax', name: 'Other non-tax revenue', values: v(133.2, 823.6, 656.4, 227.0), derived: true, note: 'Other revenue (excl. NTRA) less dividends.' },
  { id: 'R-GR', group: 'Grants', name: 'Donor grants', values: v(1481.2, 1943.0, 1943.0, 1993.0) },
];
export const REVENUE_TOTAL = v(23234.5, 29307.1, 30637.8, 33373.2);
export const TAX_TOTAL = v(19901.3, 22140.6, 24693.6, 27984.0);

/* ---------------------------------------------------------------- Expenditure, economic (Table 7) */

export const EXPENDITURE: Line[] = [
  { id: 'E-COE', group: 'Operational', name: 'Public service wages (compensation)', values: v(7859.8, 8193.5, 8381.9, 8562.8) },
  { id: 'E-GS', group: 'Operational', name: 'Goods & services', values: v(4424.3, 5438.3, 7870.4, 6155.5) },
  { id: 'E-INT', group: 'Operational', name: 'Interest on debt', values: v(3403.4, 3723.0, 4023.0, 4003.0) },
  { id: 'E-GSTT', group: 'Operational', name: 'GST & bookmakers transfers to provinces', values: v(1142.0, 1274.5, 1274.5, 1475.0) },
  { id: 'E-PFG', group: 'Operational', name: 'Provincial function grants', values: v(706.0, 770.0, 683.1, 770.0) },
  { id: 'E-PIP', group: 'Capital', name: 'Public Investment Program (GoPNG)', values: v(6131.1, 7697.0, 6393.9, 7497.0) },
  { id: 'E-DON', group: 'Capital', name: 'Donor-funded projects', values: v(1481.2, 1943.0, 1943.0, 1993.0) },
  { id: 'E-CL', group: 'Capital', name: 'Concessional-loan projects', values: v(967.2, 1226.0, 1026.0, 1226.0) },
  { id: 'E-OTH', group: 'Other', name: 'Other, not itemised in Table 7', values: v(0, 650.0, 650.1, 1440.9), derived: true, note: 'Total expenditure less operational and capital components.' },
];
export const EXPENDITURE_TOTAL = v(26115.1, 30915.2, 32245.9, 33123.2);

/* ---------------------------------------------------------------- Expenditure by sector, 2027 (Table 22) */

export type Sector = { id: string; name: string; total: number; capital: number; prev?: number; prevNote?: string; blurb: string };

// `prev` = 2026 value implied by the change Treasury/KPMG report; only where a change is stated.
export const SECTORS_2027: Sector[] = [
  { id: 'S-ADM', name: 'Administration', total: 4813.8, capital: 2202.0, blurb: 'Central agencies, Parliament, Treasury, Finance and whole-of-government services.' },
  { id: 'S-EDU', name: 'Education', total: 4688.7, capital: 289.0, prev: 2337.4, prevNote: 'Up K2,351.3m (+100.6%) on 2026.', blurb: 'Schools, teachers, tuition support and higher education.' },
  { id: 'S-CROSS', name: 'Cross-cutting', total: 4029.1, capital: 0, blurb: 'Whole-of-government items that Treasury does not assign to a single sector.' },
  { id: 'S-HLT', name: 'Health', total: 3434.9, capital: 364.0, prev: 3368.4, prevNote: 'Up K66.5m (+2.0%) on the 2026 Budget (Volume 1, p.66).', blurb: 'Hospitals, Provincial Health Authorities and medical supplies.' },
  { id: 'S-PRV', name: 'Provinces', total: 3091.5, capital: 1751.0, prev: 6868.0, prevNote: 'Down K3,776.5m (−55%) on 2026.', blurb: 'Provincial governments, DSIP and PSIP service-improvement programs.' },
  { id: 'S-TRN', name: 'Transport', total: 2656.5, capital: 1533.0, prev: 2200.9, prevNote: '+20.7% on 2026 (2026 implied).', blurb: 'Roads including Connect PNG, aviation, ports and maritime.' },
  { id: 'S-LAW', name: 'Law, justice & security', total: 2502.1, capital: 400.0, blurb: 'Police, Correctional Services, courts, Defence and election security.' },
  { id: 'S-ECO', name: 'Economic', total: 1165.3, capital: 689.0, prev: 1337.8, prevNote: '−12.9% on 2026 (2026 implied).', blurb: 'Agriculture, SMEs, commerce, lands, tourism and resources.' },
  { id: 'S-UTL', name: 'Utilities', total: 387.0, capital: 165.0, blurb: 'Power, water and sanitation.' },
  { id: 'S-COM', name: 'Community & culture', total: 220.4, capital: 104.0, blurb: 'Youth, sport, religion, culture and community development.' },
];
export const SECTOR_SUM_2027 = SECTORS_2027.reduce((a, s) => a + s.total, 0); // 26,989.3
/** Spending Table 22 does not assign to a sector (interest, transfers etc.). Derived. */
export const SECTOR_UNASSIGNED_2027 = +(HEADLINE_2027.expenditure - SECTOR_SUM_2027).toFixed(1);

/* ---------------------------------------------------------------- Sector detail, 2027 (Table 22 + sector chapter) */

/** Table 22 (Volume 1, p.62): each sector's operational and capital budget by funding type. */
export type SectorFunding = { coe: number; gs: number; gopng: number; grants: number; loans: number };

/** A named allocation from the sector chapter (Volume 1, pp.63–71). */
export type NamedAllocation = { name: string; amount: number; group: string; note?: string };

export type SectorDetail = SectorFunding & { named: NamedAllocation[] };

// Components are as printed. Where Treasury rounds, they can differ from the sector total by K0.1m.
export const SECTOR_DETAIL_2027: Record<string, SectorDetail> = {
  'S-ADM': { coe: 1048.8, gs: 480.5, gopng: 2202.0, grants: 1066.6, loans: 16.0, named: [
    { group: 'Agencies', name: 'National Parliament', amount: 449.9, note: 'K293.5m wages, K146.4m goods & services, K10.0m capital.' },
    { group: 'Key investments', name: 'District Infrastructure Development Program (Kina for Kina)', amount: 420.0 },
    { group: 'Key investments', name: 'PNG NRL bid', amount: 100.0 },
    { group: 'Key investments', name: 'Ward Services Improvement Program', amount: 100.0 },
    { group: 'Key investments', name: 'District Support Grant', amount: 62.0 },
    { group: 'Key investments', name: 'Government Office Precinct', amount: 40.0 },
    { group: 'Key investments', name: 'Wutung Border Post Infrastructure Program', amount: 25.0 },
    { group: 'Key investments', name: 'Customs Container Examination Facility', amount: 20.0 },
    { group: 'Key investments', name: 'Financial Management Information System', amount: 10.0 },
  ] },
  'S-COM': { coe: 57.8, gs: 15.6, gopng: 104.0, grants: 43.0, loans: 0, named: [
    { group: 'Key investments', name: 'Church–State Partnership Program', amount: 20.0 },
    { group: 'Key investments', name: 'Provincial Sports Infrastructure Development Program', amount: 15.0 },
    { group: 'Key investments', name: 'National Youth Development Program', amount: 10.0 },
    { group: 'Key investments', name: 'Censorship Information and Intervention', amount: 10.0 },
    { group: 'Key investments', name: 'Child Protection', amount: 5.0 },
    { group: 'Key investments', name: 'National Volunteers Intervention Program', amount: 5.0 },
    { group: 'Key investments', name: 'National Museum and Art Gallery rehabilitation', amount: 5.0 },
  ] },
  'S-CROSS': { coe: 617.8, gs: 3411.3, gopng: 0, grants: 0, loans: 0, named: [
    { group: 'Wages', name: 'State share contribution to Nambawan Super (automation)', amount: 274.8 },
    { group: 'Wages', name: 'Retirement program', amount: 148.6 },
    { group: 'Wages', name: 'Nambawan Super exit payments', amount: 129.4 },
    { group: 'Goods & services', name: 'Office rentals', amount: 400.0 },
    { group: 'Goods & services', name: 'Utility costs', amount: 400.0 },
    { group: 'Goods & services', name: 'Settlement of outstanding arrears', amount: 152.0 },
  ] },
  'S-ECO': { coe: 291.9, gs: 58.5, gopng: 689.0, grants: 109.9, loans: 16.0, named: [
    { group: 'Agriculture, trade, lands & tourism', name: 'Agriculture investments', amount: 134.0 },
    { group: 'Agriculture, trade, lands & tourism', name: 'National Land Partnership Program', amount: 102.0 },
    { group: 'Agriculture, trade, lands & tourism', name: 'National Rice Development Program', amount: 100.0 },
    { group: 'Agriculture, trade, lands & tourism', name: 'Micro, small and medium enterprises', amount: 72.0 },
    { group: 'Agriculture, trade, lands & tourism', name: 'State equity', amount: 50.0 },
    { group: 'Agriculture, trade, lands & tourism', name: 'Special Economic Zone', amount: 10.0 },
    { group: 'Mining & petroleum', name: 'Porgera infrastructure development grant', amount: 100.0 },
    { group: 'Mining & petroleum', name: 'Ramu infrastructure development grant', amount: 100.0 },
    { group: 'Mining & petroleum', name: 'Papua LNG infrastructure development grant', amount: 100.0 },
    { group: 'Mining & petroleum', name: 'Papua LNG business development grant', amount: 100.0 },
    { group: 'Mining & petroleum', name: 'Wafi infrastructure development grant', amount: 50.0 },
    { group: 'Mining & petroleum', name: 'Lihir infrastructure development grant', amount: 50.0 },
    { group: 'Mining & petroleum', name: 'Ok Tedi infrastructure development grant', amount: 50.0 },
    { group: 'Mining & petroleum', name: 'PNG LNG infrastructure development grant', amount: 50.0 },
  ] },
  'S-EDU': { coe: 3155.2, gs: 1041.0, gopng: 289.0, grants: 127.5, loans: 76.0, named: [
    { group: 'Key investments', name: 'Higher Education Program', amount: 151.0 },
    { group: 'Key investments', name: 'General Education Program', amount: 65.0, note: 'Mainly primary education.' },
    { group: 'Key investments', name: 'TVET expansion', amount: 40.0 },
    { group: 'Key investments', name: 'Research and Technology Development Programs', amount: 10.0 },
  ] },
  'S-HLT': { coe: 1501.7, gs: 1085.2, gopng: 364.0, grants: 273.0, loans: 211.0, named: [
    { group: 'Key investments', name: 'Provincial Hospitals Development Program', amount: 195.0 },
    { group: 'Key investments', name: 'Health Service Sector Development Program', amount: 63.0 },
    { group: 'Key investments', name: 'District Hospitals Development Program', amount: 50.0 },
    { group: 'Key investments', name: 'Strategic health infrastructure', amount: 50.0 },
    { group: 'Key investments', name: 'Port Moresby General Hospital cancer unit', amount: 25.0 },
    { group: 'Key investments', name: 'HIV/AIDS Support Program', amount: 5.0 },
  ] },
  'S-LAW': { coe: 1260.4, gs: 776.8, gopng: 400.0, grants: 65.0, loans: 0, named: [
    { group: 'Agencies', name: 'Judiciary (operational)', amount: 486.6,
      note: 'Plus K5.0m capital. Volume 1 prints K214.9m wages and K266.7m goods & services, which sum to K481.6m.' },
    { group: 'Agencies', name: 'Defence Force, National Intelligence Office and Narcotics Bureau (operational)', amount: 425.3 },
    { group: '2027 election security', name: 'Police', amount: 330.0 },
    { group: '2027 election security', name: 'Defence', amount: 100.0 },
    { group: '2027 election security', name: 'Correctional Services', amount: 16.0 },
    { group: '2027 election security', name: 'National Intelligence Organisation / Justice & Attorney General', amount: 3.0 },
    { group: '2027 election security', name: 'Election operations', amount: 383.5,
      note: 'The rest of the K832.5m election allocation. Volume 1 does not say which sector funds it.' },
    { group: 'Key investments', name: 'Special Police Assistance Program', amount: 200.0 },
    { group: 'Key investments', name: 'Correctional Services Infrastructure Program', amount: 20.0 },
    { group: 'Key investments', name: 'Agency case management systems', amount: 12.0 },
    { group: 'Key investments', name: 'Infrastructure and capital works', amount: 10.0 },
    { group: 'Key investments', name: 'National Jail Program', amount: 10.0 },
    { group: 'Key investments', name: 'Sector ICT Program', amount: 5.0 },
    { group: 'Key investments', name: 'Community correctional centres', amount: 5.0, note: 'In all districts.' },
    { group: 'Defence & national security', name: 'Defence and national security', amount: 86.0 },
    { group: 'Defence & national security', name: 'Defence and Correctional Service re-fleeting', amount: 20.0 },
    { group: 'Defence & national security', name: 'PNGDF Air Capability Program', amount: 20.0 },
    { group: 'Defence & national security', name: 'PNGDF Infrastructure Program', amount: 20.0 },
    { group: 'Defence & national security', name: 'Border posts', amount: 5.0 },
    { group: 'Operating programs', name: 'Prisoner rations', amount: 59.6, note: 'Across 22 provincial jails.' },
    { group: 'Operating programs', name: 'Police fuel', amount: 37.0 },
    { group: 'Operating programs', name: 'Kumul 23 counter-terrorism unit', amount: 17.7 },
  ] },
  'S-PRV': { coe: 420.9, gs: 808.2, gopng: 1751.0, grants: 76.0, loans: 35.5, named: [
    { group: 'Fixed commitments', name: 'District Services Improvement Program (DSIP)', amount: 1020.0 },
    { group: 'Fixed commitments', name: 'Provincial Services Improvement Program (PSIP)', amount: 220.0 },
    { group: 'Agencies', name: 'Autonomous Bougainville Government', amount: 506.4,
      note: 'K153.3m wages, K38.2m goods & services, K315.0m capital grants.' },
  ] },
  'S-TRN': { coe: 133.3, gs: 23.7, gopng: 1533.0, grants: 232.0, loans: 734.5, named: [
    { group: 'Roads & bridges', name: 'Connect PNG missing-link roads', amount: 470.0 },
    { group: 'Roads & bridges', name: 'National road maintenance', amount: 100.0 },
    { group: 'Roads & bridges', name: 'Sub-national road maintenance', amount: 60.0 },
    { group: 'Roads & bridges', name: 'Commodity access roads', amount: 50.0 },
    { group: 'Roads & bridges', name: 'National bridges', amount: 20.0 },
    { group: 'Air', name: 'National Airport Infrastructure Development Program', amount: 80.0 },
    { group: 'Air', name: 'Rural airstrips rehabilitation and maintenance', amount: 10.0 },
    { group: 'Air', name: 'International airports security systems upgrade', amount: 7.0 },
    { group: 'Air', name: 'National Weather Service', amount: 5.0 },
    { group: 'Sea', name: 'PNG Ports Infrastructure Investment Program', amount: 121.5 },
    { group: 'Sea', name: 'Maritime safety equipment modernisation', amount: 50.0 },
    { group: 'Sea', name: 'National Shipping Services Program', amount: 20.0 },
    { group: 'Sea', name: 'Rabaul Port upgrade', amount: 16.0 },
  ] },
  'S-UTL': { coe: 75.0, gs: 10.0, gopng: 165.0, grants: 0, loans: 137.0, named: [
    { group: 'Key investments', name: 'Air Niugini re-fleeting', amount: 250.0,
      note: 'Listed under Utilities in Volume 1, although it is larger than the sector’s K165.0m GoPNG capital.' },
    { group: 'Key investments', name: 'Power Sector Development Project', amount: 81.0 },
    { group: 'Key investments', name: 'National Power Generation Investment Program', amount: 10.0 },
    { group: 'Key investments', name: 'National Water Supply Development Program', amount: 10.0 },
    { group: 'Key investments', name: 'District Towns Water Supply Program', amount: 10.0 },
    { group: 'Key investments', name: 'Fibre Optic Connectivity Program', amount: 5.0 },
    { group: 'Key investments', name: 'Housing rehabilitation', amount: 5.0 },
  ] },
};

/** Spending outside the Table 22 sectors (Tables 19 and 22). Sums to SECTOR_UNASSIGNED_2027 within K0.2m rounding. */
export const UNASSIGNED_DETAIL_2027 = [
  { id: 'U-INT', name: 'Interest on debt', amount: 4002.8 },
  { id: 'U-GST', name: 'GST & bookmakers’ tax transfers to provinces', amount: 1475.0 },
  { id: 'U-NTRA', name: 'Revenue kept by agencies under the NTRA Act', amount: 655.9 },
];

/* ---------------------------------------------------------------- Named priorities, 2027 */

export type Priority = { name: string; amount: number; area: string; note?: string };
export const PRIORITIES_2027: Priority[] = [
  { name: 'Household assistance package', amount: 1162.0, area: 'Cost of living', note: 'K5.6bn cumulative since 2022.' },
  { name: 'District Services Improvement Program (DSIP)', amount: 1020.0, area: 'Districts' },
  { name: 'Provincial equalisation amount', amount: 978.4, area: 'Provinces', note: '6.57% of net national revenue (2025 base).' },
  { name: 'National General Election 2027', amount: 832.5, area: 'Elections', note: 'K449.0m security, K383.5m election operations.' },
  { name: 'Fuel price hold at K5.90 (six months)', amount: 797.0, area: 'Cost of living' },
  { name: 'GST zero-rating on 13 household items (Jan–Jun)', amount: 533.0, area: 'Cost of living' },
  { name: 'Connect PNG missing-link roads', amount: 470.0, area: 'Transport' },
  { name: 'Personal income tax cut (K20,001–K33,000 band)', amount: 280.0, area: 'Tax relief' },
  { name: 'Air Niugini re-fleeting', amount: 250.0, area: 'Transport' },
  { name: 'Provincial Services Improvement Program (PSIP)', amount: 220.0, area: 'Provinces' },
  { name: 'Ward Services Improvement Program', amount: 207.4, area: 'Wards', note: '6,912 wards × K30,000.' },
  { name: 'Special Police Assistance Program', amount: 200.0, area: 'Law & order' },
  { name: 'TESAS tertiary scholarships', amount: 133.9, area: 'Education' },
  { name: 'Agriculture investments', amount: 134.0, area: 'Agriculture' },
  { name: 'National Rice Development Program', amount: 100.0, area: 'Agriculture' },
  { name: 'Defence & national security', amount: 86.0, area: 'Law & order' },
  { name: 'First-home-buyer stamp duty & GST relief', amount: 75.0, area: 'Tax relief' },
  { name: 'MSME support', amount: 72.0, area: 'Business' },
];

/* ---------------------------------------------------------------- What changes for people & business */

export type Measure = { title: string; who: 'Households' | 'Workers' | 'Business' | 'Districts'; detail: string; when: string };
export const MEASURES_2027: Measure[] = [
  { title: 'Lower income tax for middle earners', who: 'Workers', detail: 'The marginal rate on income between K20,001 and K33,000 falls from 30% to 25%, worth about K650 a year to someone earning across the whole band. Revenue cost about K280m.', when: 'From 1 January 2027' },
  { title: 'GST-free basics and fuel extended', who: 'Households', detail: 'Zero-rating of 13 essential household items and the GST exemption on fuel continue, with a direct fuel subsidy and a fuel price hold at K5.90.', when: 'To 30 June 2027' },
  { title: 'First-home buyers', who: 'Households', detail: 'The K700,000 home-value cap on income tax and stamp duty concessions is removed, and eligible new homes bought by first-home buyers are GST-exempt.', when: 'From 1 January 2027' },
  { title: 'Lower tax rate for big banks', who: 'Business', detail: 'The higher rate on commercial-bank taxable income above K300m falls to 38% in 2027 and 35% from 2028, ending the two-tier system.', when: 'From 1 January 2027' },
  { title: 'GST on offshore digital services', who: 'Business', detail: 'Non-resident suppliers of streaming, software, online advertising and app services must charge GST. The B2C registration threshold is K250,000 in any 12 months.', when: '2027' },
  { title: 'Cheaper new vehicles', who: 'Households', detail: 'Import excise on brand-new motor vehicles is cut by half.', when: 'From 1 January 2027' },
  { title: 'Duty-free manufacturing inputs', who: 'Business', detail: 'Selected manufacturing inputs become duty-free, and export duty on unprocessed round logs falls above the lowest value band.', when: '2027' },
  { title: 'Beer and tobacco excise freeze', who: 'Business', detail: 'The indexation freeze on beer and tier-1 tobacco excise is extended.', when: 'To 30 November 2027' },
  { title: 'Solar and water-drilling relief', who: 'Districts', detail: 'GST relief on water-drilling equipment and solar systems bought by District Development Authorities, subject to IRC approval.', when: '2027–2030' },
];
export const MEASURES_NET_COST = 1203; // Treasury estimate of net 2027 revenue cost, K million

/* ---------------------------------------------------------------- Provinces, 2027 (Vol 1 Appendix 1) */

/**
 * Amounts in KINA (not millions), as printed.
 * staffing   = Table 1.A compensation-of-employees grant
 * function   = Table 1.B goods & services function grants
 * gst        = Table 2 GST distribution (60% of 2025 net inland GST)
 * royalties  = Table 2 royalties & dividends
 * bookmakers = Table 2 bookmakers' tax
 * ownSource  = Table 2 provincial own-source revenue (not a national transfer)
 * NCD and Bougainville sit outside the intergovernmental financing arrangement,
 * so they receive no function grants; Bougainville's Table 2 lines are not published.
 */
export type Province2027 = { id: string; staffing: number; function: number; gst: number; royalties: number; bookmakers: number; ownSource: number; partial?: string };
export const PROVINCES_2027: Province2027[] = [
  { id: 'PROV-04', staffing: 93389820, function: 30428770, gst: 27917586, royalties: 104693043, bookmakers: 0, ownSource: 1855637 },
  { id: 'PROV-06', staffing: 49226304, function: 42141933, gst: 1445818, royalties: 0, bookmakers: 0, ownSource: 344691 },
  { id: 'PROV-07', staffing: 127093233, function: 56796795, gst: 16801997, royalties: 0, bookmakers: 49876, ownSource: 11665281 },
  { id: 'PROV-01', staffing: 3849000, function: 0, gst: 676381054, royalties: 0, bookmakers: 6255921, ownSource: 0, partial: 'Outside the function-grant system; own-source revenue not published.' },
  { id: 'PROV-08', staffing: 130685644, function: 52478079, gst: 13757475, royalties: 0, bookmakers: 0, ownSource: 2628922 },
  { id: 'PROV-09', staffing: 64008860, function: 40241892, gst: 6168568, royalties: 0, bookmakers: 0, ownSource: 1253732 },
  { id: 'PROV-03', staffing: 212085206, function: 46968894, gst: 23018915, royalties: 11184000, bookmakers: 0, ownSource: 12263673 },
  { id: 'PROV-21', staffing: 85733381, function: 39092616, gst: 10079180, royalties: 7456, bookmakers: 0, ownSource: 0 },
  { id: 'PROV-17', staffing: 143084845, function: 62170618, gst: 18321458, royalties: 13000000, bookmakers: 0, ownSource: 2639267 },
  { id: 'PROV-05', staffing: 218282954, function: 28727463, gst: 76161056, royalties: 0, bookmakers: 0, ownSource: 9043187 },
  { id: 'PROV-22', staffing: 127457708, function: 51893074, gst: 11291187, royalties: 0, bookmakers: 0, ownSource: 158320 },
  { id: 'PROV-10', staffing: 154600068, function: 57785603, gst: 14437354, royalties: 0, bookmakers: 0, ownSource: 1624830 },
  { id: 'PROV-11', staffing: 230022514, function: 55133571, gst: 57117257, royalties: 6634, bookmakers: 0, ownSource: 5468022 },
  { id: 'PROV-02', staffing: 316559910, function: 38411612, gst: 285953612, royalties: 9354702, bookmakers: 12241, ownSource: 11676934 },
  { id: 'PROV-13', staffing: 214343541, function: 66538884, gst: 36184154, royalties: 4349, bookmakers: 852919, ownSource: 2609515 },
  { id: 'PROV-14', staffing: 209188997, function: 93308607, gst: 29970188, royalties: 0, bookmakers: 0, ownSource: 3442966 },
  { id: 'PROV-15', staffing: 115018532, function: 68967450, gst: 9508228, royalties: 0, bookmakers: 0, ownSource: 1485814 },
  { id: 'PROV-20', staffing: 49360766, function: 29656581, gst: 5147761, royalties: 0, bookmakers: 0, ownSource: 2044717 },
  { id: 'PROV-19', staffing: 103800996, function: 19468790, gst: 32496028, royalties: 16403019, bookmakers: 0, ownSource: 4190904 },
  { id: 'PROV-12', staffing: 171319056, function: 39356170, gst: 52434297, royalties: 0, bookmakers: 111642, ownSource: 7419802 },
  { id: 'PROV-18', staffing: 144194737, function: 58869847, gst: 39182215, royalties: 0, bookmakers: 0, ownSource: 6641365 },
  { id: 'PROV-16', staffing: 156042690, function: 0, gst: 0, royalties: 0, bookmakers: 0, ownSource: 0, partial: 'Only the staffing grant is published in Volume 1; Bougainville is funded through separate ABG grants.' },
];

/** National transfers to a province in 2027 (Kina): everything except own-source revenue. */
export const provinceTransfers = (p: Province2027) => p.staffing + p.function + p.gst + p.royalties + p.bookmakers;

export const GLOSSARY: Record<string, string> = {
  'Supplementary Budget': 'A mid-year revision of the current year’s budget. Treasury compares 2027 against the 2026 Supplementary Budget.',
  'Surplus': 'Revenue and grants exceed spending. 2027 is forecast to be PNG’s first surplus since 2010.',
  'Debt-to-GDP': 'Government debt as a share of the size of the economy (nominal GDP).',
  'Mining & petroleum tax': 'Company tax paid by mining and petroleum producers.',
  'NTRA': 'Non-Tax Revenue Agencies: statutory bodies whose fees and charges are now brought into the budget.',
  'PIP': 'Public Investment Program: the government’s capital projects such as roads, hospitals and schools.',
  'DSIP': 'District Services Improvement Program: funds allocated to each open electorate for local projects.',
  'PSIP': 'Provincial Services Improvement Program: funds allocated to each province for local projects.',
  'Function grants': 'National grants that pay for provincial goods & services in health, education, transport and other functions.',
  'Equalisation': 'The amount set aside for provinces under the intergovernmental financing arrangement, based on net national revenue.',
};

/* ---------------------------------------------------------------- People (for per-person figures) */

export const CENSUS_URL = 'https://png.unfpa.org/sites/default/files/pub-pdf/2025-11/2024-National-Population-Census-Final-Figures%20%281%29.pdf';

/** NSO 2024 National Population Census, final figures (October 2025), Table 1. */
export const POPULATION_2024 = 10185363;
export const CENSUS_2024: Record<string, number> = {
  'PROV-04': 300019, 'PROV-06': 203545, 'PROV-07': 373779, 'PROV-01': 756754, 'PROV-08': 412158,
  'PROV-09': 273950, 'PROV-03': 602085, 'PROV-17': 489971, 'PROV-05': 462566, 'PROV-10': 458406,
  'PROV-11': 800072, 'PROV-21': 365806, 'PROV-22': 455208, 'PROV-02': 997545, 'PROV-13': 761154,
  'PROV-14': 631791, 'PROV-15': 362721, 'PROV-20': 69560, 'PROV-19': 237780, 'PROV-12': 434757,
  'PROV-18': 368643, 'PROV-16': 367093,
};

/** Public-service workforce planned for 2027 (Treasury Vol 1, Table 1, headcounts). */
export const WORKFORCE_2027 = { teachers: 82701, healthWorkers: 19431, police: 8170 };

/* ---------------------------------------------------------------- Economy (NSO) */

export const NSO_GDP_URL = 'https://www.nso.gov.pg/statistics/economy/gross-domestic-products/';

/**
 * NSO national accounts, K billion. 2025 is NSO's latest release (+15.0% nominal, +6.2% real).
 * NSO measures years that have happened; budget years use Treasury's GDP forecast.
 */
export const NSO_GDP = [
  { year: 2023, nominal: 110.6, real: 69.5 },
  { year: 2024, nominal: 118.7, real: 72.2 },
  { year: 2025, nominal: 136.5, real: 76.7 },
];
export const NSO_GDP_LATEST = NSO_GDP[NSO_GDP.length - 1];
/** GDP per person: NSO GDP ÷ NSO 2024 Census population (Kina). */
export const gdpPerPerson = (nominalBn: number) => (nominalBn * 1e9) / POPULATION_2024;

/** GDP each fiscal-path year is measured against, and who measured it (K million). */
export const GDP_BASIS: Record<string, { gdp: number; source: 'NSO' | 'Treasury forecast' }> = {
  '2025A': { gdp: 136500, source: 'NSO' },
  '2026B': { gdp: 145601.0, source: 'Treasury forecast' },
  '2026S': { gdp: 160800, source: 'Treasury forecast' },
  '2027B': { gdp: 174509.1, source: 'Treasury forecast' },
};
