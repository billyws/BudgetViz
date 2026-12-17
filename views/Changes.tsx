import React, { useState } from 'react';
import { Briefcase, Home, MapPin, Wallet } from 'lucide-react';
import { SourceTag, useYear } from '../components/ui';
import { MEASURES_2027, MEASURES_NET_COST, Measure, PRIORITIES_2027 } from '../data/budget2027';
import { kinaM } from '../lib/format';

const WHO: { key: Measure['who'] | 'All'; icon?: any }[] = [
  { key: 'All' }, { key: 'Households', icon: Home }, { key: 'Workers', icon: Wallet },
  { key: 'Business', icon: Briefcase }, { key: 'Districts', icon: MapPin },
];

const Changes: React.FC = () => {
  const { year } = useYear();
  const [who, setWho] = useState<(typeof WHO)[number]['key']>('All');
  const list = MEASURES_2027.filter((m) => who === 'All' || m.who === who);
  const relief = PRIORITIES_2027.filter((p) => p.area === 'Cost of living' || p.area === 'Tax relief');
  const reliefTotal = relief.reduce((a, p) => a + p.amount, 0);

  return (
    <div className="view wrap">
      <p className="eyebrow reveal">What changes in 2027 <SourceTag kind="new" /></p>
      <h1 className="title reveal" style={{ '--i': 1 } as React.CSSProperties}>
        Lower income tax for middle earners, GST-free basics to June, and cheaper new vehicles
      </h1>
      <p className="lede reveal" style={{ '--i': 2 } as React.CSSProperties}>
        Treasury estimates the 2027 tax measures cost a net {kinaM(MEASURES_NET_COST, 2)} in revenue. Named cost-of-living
        and tax-relief items in Volume 1 add up to {kinaM(reliefTotal)}; some of them overlap.
        {year !== 2027 && ' You are viewing 2026 elsewhere in the dashboard; this page lists 2027 measures only.'}
      </p>

      <div className="toolbar reveal" style={{ '--i': 3, marginTop: 'var(--sp-6)' } as React.CSSProperties}>
        <div className="chips" role="group" aria-label="Show measures for">
          {WHO.map(({ key, icon: Icon }) => (
            <button key={key} className="chip" aria-pressed={who === key} onClick={() => setWho(key)}>
              {Icon && <Icon size={15} aria-hidden style={{ verticalAlign: -2, marginRight: 6 }} />}{key}
            </button>
          ))}
        </div>
        <span className="small muted" aria-live="polite">{list.length} measure{list.length === 1 ? '' : 's'}</span>
      </div>

      <div className="grid-3">
        {list.map((m, i) => (
          <article key={m.title} className="card measure reveal" style={{ '--i': i } as React.CSSProperties}>
            <span className="when">{m.who} · {m.when}</span>
            <h3>{m.title}</h3>
            <p className="muted small">{m.detail}</p>
          </article>
        ))}
      </div>

      <section className="section">
        <div className="section-head"><div>
          <h2 className="h2">Cost-of-living and tax relief, by size</h2>
          <p>Amounts Treasury attaches to each item for 2027.</p>
        </div></div>
        <div className="scroll">
          <table className="data stack">
            <thead><tr><th>Item</th><th>Area</th><th className="r">2027</th></tr></thead>
            <tbody>
              {relief.sort((a, b) => b.amount - a.amount).map((p) => (
                <tr key={p.name}><td>{p.name}{p.note ? <span className="muted"> · {p.note}</span> : null}</td><td>{p.area}</td><td className="r">{kinaM(p.amount)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default Changes;
