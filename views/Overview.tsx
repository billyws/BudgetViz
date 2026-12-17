import React, { useMemo } from 'react';
import { ArrowRight } from 'lucide-react';
import BalanceChart from '../components/BalanceChart';
import Sankey from '../components/Sankey';
import { SECTOR_GROUPS, SOURCE_GROUPS, USE_GROUPS, sources, usesBySector2027, usesByType } from '../lib/flows';
import { useStoredState } from '../lib/hooks';
import { InfoTip, Kpi, SourceTag, useYear } from '../components/ui';
import { ASSUMPTIONS, CENSUS_URL, FISCAL_PATH, GDP_BASIS, HEADLINE_2027, KPMG_2027, NSO_GDP, NSO_GDP_LATEST, NSO_GDP_URL, POPULATION_2024, PWC_2027, TREASURY_2027_VOL1, gdpPerPerson } from '../data/budget2027';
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

  const [flowMode, setFlowMode] = useStoredState<'type' | 'sector'>('budgetviz.flow', 'type');
  const mode = is27 ? flowMode : 'type';
  const src = useMemo(() => sources(cur, now.balance), [cur, now.balance]);
  const uses = useMemo(() => (mode === 'sector' ? usesBySector2027(now.balance) : usesByType(cur, now.balance)), [mode, cur, now.balance]);
  const topIn = [...src].filter((n) => n.group !== 'borrow').sort((a, b) => b.value - a.value);
  const topOut = [...uses].filter((n) => n.group !== 'surplus' && n.group !== 'other').sort((a, b) => b.value - a.value)[0];
  const flowTitle = `${topIn[0].label} and ${topIn[1].label.toLowerCase()} bring in the most; ${topOut.label.toLowerCase()} take${topOut.label.endsWith('s') ? '' : 's'} the largest share`;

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
          foot={<><span className="xsmall">GDP: {GDP_BASIS[cur].source}</span><span className={`delta ${now.debtPctGdp <= prev.debtPctGdp ? 'up' : 'down'}`}>{now.debtPctGdp <= prev.debtPctGdp ? '↓' : '↑'} {Math.abs(now.debtPctGdp - prev.debtPctGdp).toFixed(1)} pts</span><span>{kinaM(now.debt)} owed</span></>} />
      </div>

      <section className="section reveal" style={{ '--i': 4 } as React.CSSProperties}>
        <div className="section-head">
          <div>
            <h2 className="h2">{flowTitle}</h2>
            <p>Each band’s width is its share of the {curLabel}. Hover or tab to a band to trace it; small lines are combined.</p>
          </div>
          <div className="chips" role="group" aria-label="Show spending by">
            <button className="chip" aria-pressed={mode === 'type'} onClick={() => setFlowMode('type')}>By type of spending</button>
            <button className="chip" aria-pressed={mode === 'sector'} disabled={!is27} onClick={() => setFlowMode('sector')}
              title={is27 ? undefined : 'Treasury publishes a sector table for 2027 only'}>By sector</button>
          </div>
        </div>
        <p className="xsmall muted sk-hint" style={{ marginBottom: 'var(--sp-2)' }}>Scroll sideways to see the whole chart.</p>
        <Sankey left={src} right={uses} groups={[...SOURCE_GROUPS.filter((g) => src.some((n) => n.group === g.key)), ...(mode === 'sector' ? SECTOR_GROUPS : USE_GROUPS).filter((g) => uses.some((n) => n.group === g.key))]}
          centerLabel={curLabel} leftTotalLabel={now.balance < 0 ? 'Revenue & borrowing' : 'Revenue & grants'} rightTotalLabel={now.balance > 0 ? 'Spending & surplus' : 'Spending'} />
        <div className="chips" style={{ marginTop: 'var(--sp-4)', gap: 'var(--sp-5)' }}>
          <button className="link" onClick={() => go('revenue')}>Every revenue line <ArrowRight size={16} /></button>
          <button className="link" onClick={() => go('spending')}>Every spending line <ArrowRight size={16} /></button>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <div>
            <h2 className="h2">PNG’s economy grew to K{NSO_GDP_LATEST.nominal}bn in {NSO_GDP_LATEST.year}, about K{Math.round(gdpPerPerson(NSO_GDP_LATEST.nominal)).toLocaleString('en-PG')} per person</h2>
            <p>Gross domestic product (GDP) from the National Statistical Office, divided by the {POPULATION_2024.toLocaleString('en-PG')} people counted in NSO’s 2024 Census. NSO measures years that have happened, so the budget-year shares of GDP above use Treasury’s forecast.</p>
          </div>
        </div>
        <div className="kpis" style={{ marginTop: 0 }}>
          {NSO_GDP.map((g, i) => (
            <div key={g.year} className={`kpi ${i === NSO_GDP.length - 1 ? 'is-brand' : ''}`}>
              <div className="kpi-label">GDP {g.year} (NSO)</div>
              <div className="kpi-value">K{g.nominal}bn</div>
              <div className="kpi-foot">
                <span>K{Math.round(gdpPerPerson(g.nominal)).toLocaleString('en-PG')} per person</span>
                {i > 0 && <span className="delta up">+{(((g.real / NSO_GDP[i - 1].real) - 1) * 100).toFixed(1)}% real growth</span>}
              </div>
            </div>
          ))}
          <div className="kpi is-gold">
            <div className="kpi-label">{curLabel} compared with the economy</div>
            <div className="kpi-value">{Math.round((now.expenditure / 1000 / NSO_GDP_LATEST.nominal) * 100)}%</div>
            <div className="kpi-foot"><span>of NSO’s {NSO_GDP_LATEST.year} GDP; {(now.expenditure / GDP_BASIS[cur].gdp * 100).toFixed(0)}% of Treasury’s {curLabel.slice(0, 4)} forecast</span></div>
          </div>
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
      <p className="xsmall muted section">
        Sources: <a href={TREASURY_2027_VOL1} target="_blank" rel="noreferrer">Treasury, 2027 Budget Volume 1</a> ·{' '}
        <a href={KPMG_2027} target="_blank" rel="noreferrer">KPMG</a> and <a href={PWC_2027} target="_blank" rel="noreferrer">PwC</a> 2027 summaries ·{' '}
        GDP: <a href={NSO_GDP_URL} target="_blank" rel="noreferrer">NSO national accounts</a> ·{' '}
        Population: <a href={CENSUS_URL} target="_blank" rel="noreferrer">NSO 2024 Census</a>. An independent visualisation, not an official government publication.
      </p>
    </div>
  );
};

export default Overview;
