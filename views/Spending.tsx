import React from 'react';
import { Info } from 'lucide-react';
import { BarItem, BarList, InfoTip, SourceTag, useYear } from '../components/ui';
import { EXPENDITURE, EXPENDITURE_TOTAL, PRIORITIES_2027, SECTORS_2027, SECTOR_UNASSIGNED_2027 } from '../data/budget2027';
import { BUDGET_DATA } from '../constants';
import { kinaM } from '../lib/format';

const legacySectors = (): BarItem[] =>
  BUDGET_DATA.filter((b) => b.category === 'Sector' && !b.parentId)
    .sort((a, b) => b.allocation2026 - a.allocation2026)
    .map((s) => ({
      id: s.id, label: s.name, value: s.allocation2026 / 1e6, prev: s.allocation2025 / 1e6,
      children: BUDGET_DATA.filter((c) => c.parentId === s.id)
        .sort((a, b) => b.allocation2026 - a.allocation2026)
        .map((c) => ({ id: c.id, label: c.name, value: c.allocation2026 / 1e6, prev: c.allocation2025 / 1e6 })),
    }));

const Spending: React.FC = () => {
  const { year, cur, cmp, curLabel, cmpLabel } = useYear();
  const is27 = year === 2027;
  const total = EXPENDITURE_TOTAL[cur];
  const op = EXPENDITURE.filter((e) => e.group === 'Operational').reduce((a, e) => a + e.values[cur], 0);
  const cap = EXPENDITURE.filter((e) => e.group === 'Capital').reduce((a, e) => a + e.values[cur], 0);

  const sectorItems: BarItem[] = [
    ...SECTORS_2027.map((s) => ({
      id: s.id, label: s.name, value: s.total, prev: s.prev, split: s.capital,
      detail: <>{s.blurb} Capital (GoPNG PIP): {kinaM(s.capital)}.{s.prevNote ? ` ${s.prevNote}` : ''}</>,
    })),
    { id: 'S-NA', label: 'Not assigned to a sector', value: SECTOR_UNASSIGNED_2027, tag: 'derived' as const,
      tagTitle: 'Total spending less the Table 22 sector totals: mainly interest, provincial transfers and other central items.',
      detail: 'Total expenditure less the sum of Table 22 sector totals. It mainly covers interest on debt, GST transfers to provinces and other central items.' },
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
              ? 'Treasury Table 22. Tap a sector for what it covers. The grey part of each bar is capital investment; the tick marks 2026 where Treasury reports the change.'
              : 'Sector detail for 2026 from the earlier edition of this dashboard. Tap a sector to see its programs.'}</p>
          </div>
          {!is27 && <SourceTag kind="legacy" />}
        </div>
        {is27
          ? <BarList items={sectorItems} expandable curLabel="2027 total" prevLabel="2026 (implied)" splitLabels={['Recurrent', 'Capital']} showShare={total} />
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
