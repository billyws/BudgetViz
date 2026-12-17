import React from 'react';
import { ArrowRight } from 'lucide-react';
import BalanceChart from '../components/BalanceChart';
import { BarList, InfoTip, Kpi, SourceTag, useYear } from '../components/ui';
import { ASSUMPTIONS, EXPENDITURE, FISCAL_PATH, HEADLINE_2027, REVENUE } from '../data/budget2027';
import { kinaM, kinaSigned, pct } from '../lib/format';

const THEMES = [
  { t: 'Return to surplus', d: 'A K250m surplus ends 16 straight years of deficits and completes the deficit-reduction path from the 2020 peak.' },
  { t: 'Resource-led growth', d: 'Real growth is forecast to rebound to 5.8% as El Niño eases and Papua LNG construction gets under way.' },
  { t: 'Capital investment', d: 'A K10.7bn capital program funds Connect PNG roads, provincial infrastructure, hospitals and schools.' },
  { t: 'Cost-of-living relief', d: 'A K1.2bn household package, GST-free basics, a fuel price hold and a lower income-tax rate for middle earners.' },
  { t: 'Debt coming down', d: 'Debt is forecast to fall to 40.0% of GDP, from 43.6% in 2026, as the government starts paying down borrowing.' },
  { t: 'Election year', d: 'Up to K832.5m is set aside for the 2027 National General Election, including K449m for security.' },
];

const Overview: React.FC<{ go: (r: any) => void }> = ({ go }) => {
  const { year, cur, cmp, curLabel, cmpLabel } = useYear();
  const now = FISCAL_PATH.find((f) => f.key === cur)!;
  const prev = FISCAL_PATH.find((f) => f.key === cmp)!;
  const is27 = year === 2027;

  const topRev = [...REVENUE].sort((a, b) => b.values[cur] - a.values[cur]).slice(0, 5);
  const topExp = [...EXPENDITURE].filter((e) => !e.derived).sort((a, b) => b.values[cur] - a.values[cur]).slice(0, 5);

  return (
    <div className="view wrap">
      <section className="hero">
        <div>
          <p className="eyebrow reveal">
            {curLabel} · {is27 ? `“${HEADLINE_2027.theme}”` : '“Security with Growth”'}
            {is27 && <SourceTag kind="new" title="Presented to Parliament in December 2026." />}
          </p>
          <h1 className="title-hero reveal" style={{ '--i': 1 } as React.CSSProperties}>
            {is27 ? 'PNG’s first budget surplus since 2010' : 'The 2026 deficit is cut to 1.1% of GDP'}
          </h1>
          <p className="lede reveal" style={{ '--i': 2 } as React.CSSProperties}>
            {is27
              ? <>Revenue of {kinaM(now.revenue)} is forecast to cover {kinaM(now.expenditure)} of spending, leaving a surplus of {kinaM(now.balance, 2)} ({pct(now.balancePctGdp)} of GDP). In 2020 the deficit was {HEADLINE_2027.deficit2020PctGdp}% of GDP.</>
              : <>The 2026 Budget planned {kinaM(now.expenditure)} of spending against {kinaM(now.revenue)} of revenue, a deficit of {kinaM(Math.abs(now.balance))}. The mid-year Supplementary Budget raised both sides by about K1.3bn and kept the same deficit.</>}
          </p>
        </div>
        <div className="reveal" style={{ '--i': 2 } as React.CSSProperties}>
          <BalanceChart highlight={cur === '2026B' ? '2026B' : '2027B'} />
          <p className="xsmall muted" style={{ marginTop: 'var(--sp-2)' }}>
            Budget balance, Kina. Hover or tab to a bar for revenue and spending. 2028 is Treasury’s projection.
          </p>
        </div>
      </section>

      <div className="kpis" aria-live="polite">
        <Kpi i={0} tone="brand" label="Total spending" value={now.expenditure} prev={prev.expenditure} foot={<span>vs {cmpLabel}</span>} />
        <Kpi i={1} label="Revenue & grants" value={now.revenue} prev={prev.revenue} good="up" foot={<span>vs {cmpLabel}</span>} />
        <Kpi i={2} tone={now.balance >= 0 ? 'gold' : undefined} label={<>Budget balance <InfoTip term="Surplus" /></>}
          value={now.balance} format={(n) => kinaSigned(n, 1)}
          foot={<span>{now.balancePctGdp > 0 ? '+' : ''}{now.balancePctGdp}% of GDP</span>} />
        <Kpi i={3} label={<>Debt to GDP <InfoTip term="Debt-to-GDP" /></>} value={now.debtPctGdp} format={(n) => pct(n)}
          foot={<><span className={`delta ${now.debtPctGdp <= prev.debtPctGdp ? 'up' : 'down'}`}>{now.debtPctGdp <= prev.debtPctGdp ? '↓' : '↑'} {Math.abs(now.debtPctGdp - prev.debtPctGdp).toFixed(1)} pts</span><span>{kinaM(now.debt)} owed</span></>} />
      </div>

      <section className="section grid-2">
        <div className="reveal" style={{ '--i': 4 } as React.CSSProperties}>
          <div className="section-head">
            <div><h2 className="h2">Where the money comes from</h2><p>Five largest of {REVENUE.length} revenue lines, {curLabel}.</p></div>
            <button className="link" onClick={() => go('revenue')}>All revenue <ArrowRight size={16} /></button>
          </div>
          <BarList items={topRev.map((r) => ({ id: r.id, label: r.name, value: r.values[cur], prev: r.values[cmp], tag: r.derived ? 'derived' : undefined }))}
            curLabel={curLabel} prevLabel={cmpLabel} good="up" />
        </div>
        <div className="reveal" style={{ '--i': 5 } as React.CSSProperties}>
          <div className="section-head">
            <div><h2 className="h2">Where it goes</h2><p>Five largest types of spending, {curLabel}.</p></div>
            <button className="link" onClick={() => go('spending')}>All spending <ArrowRight size={16} /></button>
          </div>
          <BarList items={topExp.map((r) => ({ id: r.id, label: r.name, value: r.values[cur], prev: r.values[cmp] }))}
            curLabel={curLabel} prevLabel={cmpLabel} />
        </div>
      </section>

      {is27 && (
        <section className="section">
          <div className="section-head"><div><h2 className="h2">Six things to know about the 2027 Budget</h2></div></div>
          <div className="grid-3">
            {THEMES.map((t, i) => (
              <div key={t.t} className="card reveal" style={{ '--i': i } as React.CSSProperties}>
                <h3 className="h3">{t.t}</h3>
                <p className="muted">{t.d}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {is27 && (
        <section className="section">
          <div className="section-head">
            <div><h2 className="h2">What the forecast assumes</h2>
              <p>The surplus depends on these. Treasury projects growth to rebound in 2027 and gold and copper prices to stay high.</p></div>
          </div>
          <div className="scroll">
            <table className="data">
              <thead><tr><th>Assumption</th><th className="r">2026</th><th className="r">2027</th><th>Unit</th></tr></thead>
              <tbody>
                {ASSUMPTIONS.map((a) => (
                  <tr key={a.label}>
                    <td>{a.label}</td>
                    <td className="r">{a.unit === '%' ? a.y2026.toFixed(1) : a.y2026.toLocaleString('en-PG')}</td>
                    <td className="r"><b>{a.unit === '%' ? a.y2027.toFixed(1) : a.y2027.toLocaleString('en-PG')}</b></td>
                    <td className="muted">{a.unit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
};

export default Overview;
