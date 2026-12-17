import React from 'react';
import { Info } from 'lucide-react';
import { BarList, InfoTip, Kpi, Strip, useYear } from '../components/ui';
import { REVENUE, REVENUE_TOTAL, TAX_TOTAL } from '../data/budget2027';
import { kinaM, pct, share } from '../lib/format';

const Revenue: React.FC = () => {
  const { year, cur, cmp, curLabel, cmpLabel } = useYear();
  const total = REVENUE_TOTAL[cur];
  const sorted = [...REVENUE].sort((a, b) => b.values[cur] - a.values[cur]);
  const top = sorted[0];
  const tax = TAX_TOTAL[cur];
  const grants = REVENUE.find((r) => r.id === 'R-GR')!.values[cur];
  const nonTax = total - tax - grants;
  const growth = [...REVENUE].filter((r) => r.values[cmp] > 100)
    .sort((a, b) => (b.values[cur] - b.values[cmp]) - (a.values[cur] - a.values[cmp]))[0];

  return (
    <div className="view wrap">
      <p className="eyebrow reveal">Revenue · {curLabel} compared with {cmpLabel}</p>
      <h1 className="title reveal" style={{ '--i': 1 } as React.CSSProperties}>
        {top.name} is the largest source, at {kinaM(top.values[cur])} or {pct(share(top.values[cur], total), 0)} of revenue
      </h1>
      <p className="lede reveal" style={{ '--i': 2 } as React.CSSProperties}>
        Total revenue and grants of {kinaM(total)}, up {kinaM(total - REVENUE_TOTAL[cmp])} on the {cmpLabel}.
        The biggest rise is in {growth.name.toLowerCase()} (+{kinaM(growth.values[cur] - growth.values[cmp])}).
      </p>

      <div className="kpis">
        <Kpi i={0} tone="brand" label="Revenue & grants" value={total} prev={REVENUE_TOTAL[cmp]} good="up" />
        <Kpi i={1} label="Tax revenue" value={tax} prev={TAX_TOTAL[cmp]} good="up" foot={<span>{pct(share(tax, total), 0)} of total</span>} />
        <Kpi i={2} label={<>Non-tax revenue <InfoTip term="NTRA" /></>} value={nonTax} foot={<span>Dividends, fees and agency revenue</span>} />
        <Kpi i={3} label="Donor grants" value={grants} foot={<span>{pct(share(grants, total), 0)} of total</span>} />
      </div>

      <section className="section reveal" style={{ '--i': 3 } as React.CSSProperties}>
        <h2 className="h3">How {year} revenue splits</h2>
        <Strip parts={[
          { label: 'Tax', value: tax, color: 'var(--c-brand)', ink: 'var(--c-on-brand)' },
          { label: 'Non-tax', value: nonTax, color: 'var(--c-bar-alt)', ink: 'var(--c-bg)' },
          { label: 'Grants', value: grants, color: 'var(--c-gold)', ink: 'var(--c-on-gold)' },
        ]} />
      </section>

      <section className="section">
        <div className="section-head">
          <div>
            <h2 className="h2">Every revenue line</h2>
            <p>The bar is the {curLabel}; the black tick marks the {cmpLabel}. Hover a row for exact figures.</p>
          </div>
        </div>
        <BarList items={sorted.map((r) => ({
          id: r.id, label: r.name, value: r.values[cur], prev: r.values[cmp],
          tag: r.derived ? 'derived' : undefined, tagTitle: r.note,
        }))} curLabel={curLabel} prevLabel={cmpLabel} good="up" showShare={total} />
        {year === 2027 && (
          <p className="note" style={{ marginTop: 'var(--sp-5)' }}>
            <Info size={16} aria-hidden />
            <span>Dividends fall to {kinaM(1700)} from {kinaM(2214.8)} in the 2026 Supplementary Budget, while net GST rises 34%; from 2027 GST also applies to offshore digital services. Mining and petroleum tax rests on gold at US$4,500/oz and copper at US$14,000/t.</span>
          </p>
        )}
      </section>
    </div>
  );
};

export default Revenue;
