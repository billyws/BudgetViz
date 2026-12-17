import React, { useMemo, useState } from 'react';
import { Info } from 'lucide-react';
import ProvinceMap, { MapDatum } from '../components/ProvinceMap';
import { BarList, InfoTip, SourceTag, Strip, useYear } from '../components/ui';
import { CENSUS_2024, PROVINCES_2027, provinceTransfers } from '../data/budget2027';
import { BUDGET_DATA } from '../constants';
import { kina } from '../lib/format';

type Measure = 'total' | 'perPerson' | 'function' | 'gst';
const MEASURES: { key: Measure; label: string; short: string }[] = [
  { key: 'total', label: 'National transfers', short: 'transfers' },
  { key: 'perPerson', label: 'Per person', short: 'transfers per person' },
  { key: 'function', label: 'Function grants', short: 'function grants' },
  { key: 'gst', label: 'GST share', short: 'GST share' },
];

const PROVS = BUDGET_DATA.filter((b) => b.category === 'Province');
const nameOf = (id: string) => PROVS.find((p) => p.id === id)?.name ?? id;
const popOf = (id: string) => CENSUS_2024[id] ?? PROVS.find((p) => p.id === id)?.population ?? 0;
const perPerson = (k: number) => `K${Math.round(k).toLocaleString('en-PG')}`;

const Provinces: React.FC = () => {
  const { year } = useYear();
  const is27 = year === 2027;
  const [measure, setMeasure] = useState<Measure>('total');
  const [selected, setSelected] = useState<string | null>('PROV-02');
  const [hover, setHover] = useState<string | null>(null);
  const m = is27 ? measure : (measure === 'perPerson' ? 'perPerson' : 'total');

  const rows: (MapDatum & { raw: number })[] = useMemo(() => {
    if (is27) {
      return PROVINCES_2027.map((p) => {
        const t = provinceTransfers(p);
        const raw = m === 'total' ? t : m === 'perPerson' ? t / popOf(p.id) : m === 'function' ? p.function : p.gst;
        const partial = p.id === 'PROV-16';
        const fmt = m === 'perPerson' ? perPerson(raw) : kina(raw);
        return { id: p.id, name: nameOf(p.id), value: raw, raw, partial, label: `${MEASURES.find((x) => x.key === m)!.label}: ${fmt}${partial ? ' (partial data)' : ''}` };
      });
    }
    return PROVS.map((p) => {
      const raw = m === 'perPerson' ? p.allocation2026 / popOf(p.id) : p.allocation2026;
      const fmt = m === 'perPerson' ? perPerson(raw) : kina(raw);
      return { id: p.id, name: p.name, value: raw, raw, label: `2026 allocation${m === 'perPerson' ? ' per person' : ''}: ${fmt}` };
    });
  }, [is27, m]);

  const ranked = [...rows].sort((a, b) => b.raw - a.raw);
  const max = Math.max(...ranked.filter((r) => !r.partial).map((r) => r.raw));
  const fmt = (n: number) => (m === 'perPerson' ? perPerson(n) : kina(n));
  const sel = selected ?? ranked[0].id;
  const p27 = PROVINCES_2027.find((p) => p.id === sel)!;
  const legacy = PROVS.find((p) => p.id === sel)!;
  const [first, second] = ranked.filter((r) => !r.partial);

  return (
    <div className="view wrap">
      <p className="eyebrow reveal">Provinces · {is27 ? '2027 Budget, Volume 1 Appendix 1' : '2026 estimates'}
        {is27 ? <SourceTag kind="official" /> : <SourceTag kind="legacy" />}</p>
      <h1 className="title reveal" style={{ '--i': 1 } as React.CSSProperties}>
        {is27
          ? `${first.name} and ${second.name} receive the most from the national budget in 2027`
          : `${first.name} and ${second.name} had the largest 2026 allocations`}
      </h1>
      <p className="lede reveal" style={{ '--i': 2 } as React.CSSProperties}>
        {is27
          ? <>Transfers to provinces: staffing grants, function grants for services, a 60% share of the GST collected in each province, royalties and bookmakers’ tax. Choose a province on the map or in the list.</>
          : <>Provincial totals from the earlier edition of this dashboard, with district (DSIP) and project detail. Choose a province on the map or in the list.</>}
      </p>

      <div className="toolbar reveal" style={{ '--i': 3, marginTop: 'var(--sp-6)' } as React.CSSProperties}>
        <div className="chips" role="group" aria-label="Colour the map by">
          {MEASURES.filter((x) => is27 || x.key === 'total' || x.key === 'perPerson').map((x) => (
            <button key={x.key} className="chip" aria-pressed={m === x.key} onClick={() => setMeasure(x.key)}>
              {is27 || x.key !== 'total' ? x.label : '2026 allocation'}
            </button>
          ))}
        </div>
        {is27 && <span className="small muted" style={{ display: 'inline-flex', gap: 4, alignItems: 'center' }}>What are function grants? <InfoTip term="Function grants" /></span>}
      </div>

      <div className="map-layout">
        <div className="reveal" style={{ '--i': 4 } as React.CSSProperties}>
          <ProvinceMap data={rows} selected={sel} hover={hover} onSelect={setSelected} onHover={setHover}
            format={fmt} measureLabel={MEASURES.find((x) => x.key === m)!.short} />
        </div>

        <aside className="reveal" style={{ '--i': 5 } as React.CSSProperties} aria-label="Province details">
          <div className="card" style={{ marginBottom: 'var(--sp-5)' }} aria-live="polite">
            <h2 className="h3">{nameOf(sel)}</h2>
            {is27 ? <>
              <p className="kpi-value" style={{ fontSize: 'var(--fs-xl)' }}>{kina(provinceTransfers(p27))}</p>
              <p className="small muted" style={{ marginBottom: 'var(--sp-4)' }}>
                national transfers in 2027 · {perPerson(provinceTransfers(p27) / popOf(sel))} per person · {popOf(sel).toLocaleString('en-PG')} people
              </p>
              <Strip parts={[
                { label: 'Staffing', value: p27.staffing, color: 'var(--c-brand)', ink: 'var(--c-on-brand)' },
                { label: 'Function', value: p27.function, color: 'var(--c-bar-alt)', ink: 'var(--c-bg)' },
                { label: 'GST', value: p27.gst, color: 'var(--c-gold)', ink: 'var(--c-on-gold)' },
                { label: 'Royalties', value: p27.royalties + p27.bookmakers, color: 'var(--c-ink)', ink: 'var(--c-bg)' },
              ].filter((x) => x.value > 0)} />
              <table className="data" style={{ marginTop: 'var(--sp-4)' }}>
                <tbody>
                  <tr><td>Staffing grant</td><td className="r">{kina(p27.staffing)}</td></tr>
                  <tr><td>Function grants</td><td className="r">{kina(p27.function)}</td></tr>
                  <tr><td>GST share</td><td className="r">{kina(p27.gst)}</td></tr>
                  <tr><td>Royalties & dividends</td><td className="r">{kina(p27.royalties)}</td></tr>
                  <tr><td>Bookmakers’ tax</td><td className="r">{kina(p27.bookmakers)}</td></tr>
                  <tr><td className="muted">Own-source revenue (not a transfer)</td><td className="r muted">{kina(p27.ownSource)}</td></tr>
                </tbody>
              </table>
              {p27.partial && <p className="note" style={{ marginTop: 'var(--sp-3)' }}><Info size={16} aria-hidden /><span>{p27.partial}</span></p>}
            </> : <>
              <p className="kpi-value" style={{ fontSize: 'var(--fs-xl)' }}>{kina(legacy.allocation2026)}</p>
              <p className="small muted" style={{ marginBottom: 'var(--sp-4)' }}>2026 allocation · {perPerson(legacy.allocation2026 / popOf(sel))} per person · {popOf(sel).toLocaleString('en-PG')} people (2024 Census)</p>
              <BarList items={BUDGET_DATA.filter((b) => b.parentId === sel).map((b) => ({
                id: b.id, label: `${b.name}${b.category === 'District' ? ' (DSIP)' : ''}`, value: b.allocation2026 / 1e6,
              }))} curLabel="2026" />
            </>}
          </div>

          <h2 className="h3">All provinces</h2>
          <ol className="rank" aria-label={`Provinces ranked by ${MEASURES.find((x) => x.key === m)!.short}`}>
            {ranked.map((r, i) => (
              <li key={r.id}>
                <button aria-pressed={sel === r.id} className={hover === r.id ? 'is-hover' : ''}
                  onClick={() => setSelected(r.id)} onMouseEnter={() => setHover(r.id)} onMouseLeave={() => setHover(null)}
                  title={r.partial ? 'Partial data' : fmt(r.raw)}>
                  <span className="n">{i + 1}</span>
                  <span>
                    <span className="small" style={{ fontWeight: 500 }}>{r.name}{r.partial ? ' *' : ''}</span>
                    <span className="mini"><span style={{ width: `${Math.min(100, (r.raw / max) * 100)}%` }} /></span>
                  </span>
                  <span className="small num">{fmt(r.raw)}</span>
                </button>
              </li>
            ))}
          </ol>
          <p className="xsmall muted" style={{ marginTop: 'var(--sp-2)' }}>
            {is27 ? '* Partial: Bougainville’s transfers beyond the staffing grant are not published in Volume 1. ' : ''}
            Per-person figures use the 2024 National Population Census.
          </p>
        </aside>
      </div>
    </div>
  );
};

export default Provinces;
