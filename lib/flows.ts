import { EXPENDITURE, Period, REVENUE, SECTORS_2027, SECTOR_UNASSIGNED_2027 } from '../data/budget2027';
import type { FlowGroup, FlowNode } from '../components/Sankey';

/**
 * Builds Sankey inputs from the Treasury tables. Small lines are combined so
 * every band is wide enough to read. Inputs always equal outputs:
 * a surplus becomes an output, a deficit becomes a borrowing input.
 */
const val = (id: string, p: Period) => REVENUE.find((r) => r.id === id)?.values[p] ?? EXPENDITURE.find((r) => r.id === id)!.values[p];
const sum = (ids: string[], p: Period) => ids.reduce((a, id) => a + val(id, p), 0);

export const SOURCE_GROUPS: FlowGroup[] = [
  { key: 'tax', label: 'Tax', color: 'var(--c-brand)' },
  { key: 'nontax', label: 'Non-tax', color: 'var(--c-bar-alt)' },
  { key: 'grants', label: 'Grants', color: 'var(--c-gold)' },
  { key: 'borrow', label: 'Borrowing (deficit)', color: 'var(--c-ink)', hatch: true },
];
export const USE_GROUPS: FlowGroup[] = [
  { key: 'run', label: 'Running costs & interest', color: 'var(--c-brand)' },
  { key: 'cap', label: 'Capital projects', color: 'var(--c-bar-alt)' },
  { key: 'prov', label: 'Transfers to provinces', color: 'var(--c-flow-3)' },
  { key: 'other', label: 'Other / not assigned', color: 'var(--c-line-strong)' },
  { key: 'surplus', label: 'Surplus', color: 'var(--c-gold)', hatch: true },
];
export const SECTOR_GROUPS: FlowGroup[] = [
  { key: 'svc', label: 'Sectors', color: 'var(--c-brand)' },
  { key: 'other', label: 'Not assigned to a sector', color: 'var(--c-line-strong)' },
  { key: 'surplus', label: 'Surplus', color: 'var(--c-gold)', hatch: true },
];

export function sources(p: Period, balance: number): FlowNode[] {
  const nodes: FlowNode[] = [
    { id: 'mpt', label: 'Mining & petroleum tax', value: val('R-MPT', p), group: 'tax' },
    { id: 'pit', label: 'Personal income tax', value: val('R-PIT', p), group: 'tax' },
    { id: 'cit', label: 'Company tax', value: val('R-CIT', p), group: 'tax' },
    { id: 'gst', label: 'GST', value: val('R-GST', p), group: 'tax' },
    { id: 'cus', label: 'Excise, import & export', value: sum(['R-EXC', 'R-IEX', 'R-IMP', 'R-EXP'], p), group: 'tax' },
    { id: 'otx', label: 'Other taxes', value: sum(['R-DWT', 'R-OTX'], p), group: 'tax' },
    { id: 'div', label: 'Dividends', value: val('R-DIV', p), group: 'nontax' },
    { id: 'ntr', label: 'Agency & other non-tax', value: sum(['R-NTRA', 'R-ONT'], p), group: 'nontax' },
    { id: 'grt', label: 'Donor grants', value: val('R-GR', p), group: 'grants' },
  ];
  if (balance < 0) nodes.push({ id: 'borrow', label: 'Borrowing (deficit)', value: -balance, group: 'borrow' });
  return nodes;
}

export function usesByType(p: Period, balance: number): FlowNode[] {
  const nodes: FlowNode[] = [
    { id: 'coe', label: 'Public service wages', value: val('E-COE', p), group: 'run' },
    { id: 'gs', label: 'Goods & services', value: val('E-GS', p), group: 'run' },
    { id: 'int', label: 'Interest on debt', value: val('E-INT', p), group: 'run' },
    { id: 'prv', label: 'Provinces: grants & GST', value: sum(['E-GSTT', 'E-PFG'], p), group: 'prov' },
    { id: 'pip', label: 'Public Investment Program', value: val('E-PIP', p), group: 'cap' },
    { id: 'don', label: 'Donor & loan projects', value: sum(['E-DON', 'E-CL'], p), group: 'cap' },
    { id: 'oth', label: 'Other, not itemised', value: val('E-OTH', p), group: 'other' },
  ].filter((n) => n.value > 0);
  if (balance > 0) nodes.push({ id: 'surplus', label: 'Surplus', value: balance, group: 'surplus' });
  return nodes;
}

export function usesBySector2027(balance: number): FlowNode[] {
  const s = (id: string) => SECTORS_2027.find((x) => x.id === id)!.total;
  const nodes: FlowNode[] = [
    { id: 'adm', label: 'Administration', value: s('S-ADM'), group: 'svc' },
    { id: 'edu', label: 'Education', value: s('S-EDU'), group: 'svc' },
    { id: 'crs', label: 'Cross-cutting', value: s('S-CROSS'), group: 'svc' },
    { id: 'hlt', label: 'Health', value: s('S-HLT'), group: 'svc' },
    { id: 'prv', label: 'Provinces', value: s('S-PRV'), group: 'svc' },
    { id: 'trn', label: 'Transport', value: s('S-TRN'), group: 'svc' },
    { id: 'law', label: 'Law, justice & security', value: s('S-LAW'), group: 'svc' },
    { id: 'eco', label: 'Economic', value: s('S-ECO'), group: 'svc' },
    { id: 'utl', label: 'Utilities & community', value: s('S-UTL') + s('S-COM'), group: 'svc' },
    { id: 'na', label: 'Interest, transfers & other', value: SECTOR_UNASSIGNED_2027, group: 'other' },
  ];
  if (balance > 0) nodes.push({ id: 'surplus', label: 'Surplus', value: balance, group: 'surplus' });
  return nodes;
}
