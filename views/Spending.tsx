import React from 'react';
import { Info } from 'lucide-react';
import { BarItem, BarList, InfoTip, SourceTag, useYear } from '../components/ui';
import { EXPENDITURE, EXPENDITURE_TOTAL, NamedAllocation, PRIORITIES_2027, SECTORS_2027, SECTOR_DETAIL_2027, SECTOR_UNASSIGNED_2027, SectorFunding, UNASSIGNED_DETAIL_2027 } from '../data/budget2027';
import { BUDGET_DATA } from '../constants';
import { kinaExact, kinaM } from '../lib/format';

const legacySectors = (): BarItem[] =>
  BUDGET_DATA.filter((b) => b.category === 'Sector' && !b.parentId)
    .sort((a, b) => b.allocation2026 - a.allocation2026)
    .map((s) => ({
      id: s.id, label: s.name, value: s.allocation2026 / 1e6, prev: s.allocation2025 / 1e6,
      children: BUDGET_DATA.filter((c) => c.parentId === s.id)
        .sort((a, b) => b.allocation2026 - a.allocation2026)
        .map((c) => ({ id: c.id, label: c.name, value: c.allocation2026 / 1e6, prev: c.allocation2025 / 1e6 })),
    }));

/** Table 22 funding split for one sector, as two expandable groups: running costs and capital. */
const fundingTree = (id: string, f: SectorFunding): BarItem[] => {
  const nz = (items: BarItem[]) => items.filter((x) => x.value > 0);
  const op = nz([
    { id: `${id}-coe`, label: 'Wages and salaries', value: f.coe },
    { id: `${id}-gs`, label: 'Goods & services', value: f.gs },
  ]);
  const cap = nz([
    { id: `${id}-gopng`, label: 'Government-funded projects (GoPNG)', value: f.gopng },
    { id: `${id}-grants`, label: 'Donor grants', value: f.grants },
    { id: `${id}-loans`, label: 'Concessional loans', value: f.loans },
  ]);
  return nz([
    { id: `${id}-op`, label: 'Running costs', value: f.coe + f.gs, children: op },
    { id: `${id}-cap`, label: 'Capital investment', value: f.gopng + f.grants + f.loans, children: cap },
  ]);
};

/** Named agencies and programs from the sector chapter, grouped. Not additive, so shown as a list, not bars. */
const NamedList: React.FC<{ items: NamedAllocation[] }> = ({ items }) => {
  const groups: Record<string, NamedAllocation[]> = {};
  items.forEach((x) => (groups[x.group] ??= []).push(x));
  return (
    <div className="named">
      <p className="named-head">Named in the sector chapter <span className="muted">· not a complete list; some items overlap</span></p>
      {Object.entries(groups).map(([g, rows]) => (
        <div key={g} className="named-group">
          <p className="named-group-title">{g}</p>
          <ul>
            {rows.map((r) => (
              <li key={r.name}>
                <span>{r.name}{r.note && <span className="named-note">{r.note}</span>}</span>
                <span className="num">{kinaExact(r.amount)}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
};

const Spending: React.FC = () => {
  const { year, cur, cmp, curLabel, cmpLabel } = useYear();
  const is27 = year === 2027;
  const total = EXPENDITURE_TOTAL[cur];
  const op = EXPENDITURE.filter((e) => e.group === 'Operational').reduce((a, e) => a + e.values[cur], 0);
  const cap = EXPENDITURE.filter((e) => e.group === 'Capital').reduce((a, e) => a + e.values[cur], 0);

  const sectorItems: BarItem[] = [
    ...SECTORS_2027.map((s) => {
      const f = SECTOR_DETAIL_2027[s.id];
      return {
        id: s.id, label: s.name, value: s.total, prev: s.prev, split: f.gopng + f.grants + f.loans,
        children: fundingTree(s.id, f),
        detail: <>{s.blurb}{s.prevNote ? ` ${s.prevNote}` : ''}</>,
        after: f.named.length > 0 ? <NamedList items={f.named} /> : undefined,
      };
    }),
    { id: 'S-NA', label: 'Not assigned to a sector', value: SECTOR_UNASSIGNED_2027, tag: 'derived' as const,
      tagTitle: 'Total spending less the Table 22 sector totals.',
      detail: 'Total expenditure less the Table 22 sector totals. Treasury’s Tables 19 and 22 account for all of it, within K0.2m of rounding.',
      children: UNASSIGNED_DETAIL_2027.map((u) => ({ id: u.id, label: u.name, value: u.amount })) },
  ];

  return (
    <div className="view wrap">
      <p className="eyebrow reveal">Spending · {curLabel}</p>
      <h1 className="title reveal" style={{ '--i': 1 } as React.CSSProperties}>
        {is27 ? 'Education doubles to K4.7bn while the Provinces sector falls by more than half'
          : 'The 2026 Budget planned K30.9bn of spending, 18% more than 2025’s actual'}
      </h1>
      <p className="lede reveal" style={{ '--i': 2 } as React.CSSProperties}>
        {kinaM(total)} in total: {kinaM(op)} to run government and pay interest, {kinaM(cap)} for capital projects
        {total - op - cap > 1 ? <>, and {kinaM(total - op - cap)} of other items</> : null}.
        {is27 && ' Treasury reports Education up K2,351m and Provinces down K3,777m on 2026.'}
      </p>

      <section className="section">
        <div className="section-head">
          <div>
            <h2 className="h2">By sector</h2>
            <p>{is27
              ? 'Treasury Table 22. Tap a sector to split it into running costs and capital, then tap again for wages, goods & services, government projects, donor grants and loans. Each sector also lists the agencies and programs Treasury names. The grey part of each bar is capital investment; the tick marks 2026 where Treasury reports the change.'
              : 'Sector detail for 2026 from the earlier edition of this dashboard. Tap a sector to see its programs.'}</p>
          </div>
          {!is27 && <SourceTag kind="legacy" />}
        </div>
        {is27
          ? <BarList items={sectorItems} expandable curLabel="2027 total" prevLabel="2026 (implied)" splitLabels={['Running costs', 'Capital investment']} showShare={total} />
          : <BarList items={legacySectors()} expandable curLabel="2026 estimate" prevLabel="2025 estimate" />}
      </section>

      <section className="section">
        <div className="section-head">
          <div>
            <h2 className="h2">By type of spending</h2>
            <p>Treasury Table 7. The bar is the {curLabel}; the tick marks the {cmpLabel}.</p>
          </div>
        </div>
        <BarList items={EXPENDITURE.filter((e) => e.values[cur] > 0).map((e) => ({
          id: e.id, label: e.name, value: e.values[cur], prev: e.values[cmp] || undefined,
          tag: e.derived ? 'derived' : undefined, tagTitle: e.note,
        }))} curLabel={curLabel} prevLabel={cmpLabel} showShare={total} />
        <p className="note" style={{ marginTop: 'var(--sp-5)' }}>
          <Info size={16} aria-hidden />
          <span>Interest on debt is {kinaM(EXPENDITURE.find((e) => e.id === 'E-INT')!.values[cur])}, about {Math.round(EXPENDITURE.find((e) => e.id === 'E-INT')!.values[cur] / total * 100)}% of all spending{is27 ? ', more than the whole Health sector (K3.4bn)' : ''}.</span>
        </p>
      </section>

      {is27 && (
        <section className="section">
          <div className="section-head">
            <div>
              <h2 className="h2">Named priorities in 2027</h2>
              <p>Allocations Treasury singles out in Volume 1. Some overlap the sector totals above. Tap for details.</p>
            </div>
            <span className="small muted" style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
              <InfoTip term="DSIP" /> <InfoTip term="PSIP" /> Glossary
            </span>
          </div>
          <BarList expandable curLabel="2027" items={PRIORITIES_2027.map((p, i) => ({
            id: 'P' + i, label: p.name, value: p.amount,
            detail: <>{p.area}.{p.note ? ` ${p.note}` : ''}</>,
          }))} />
        </section>
      )}
    </div>
  );
};

export default Spending;
