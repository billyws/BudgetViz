import React from 'react';
import { FISCAL_PATH, GDP_BASIS } from '../data/budget2027';
import { kinaSigned, kinaExact } from '../lib/format';
import { useMounted } from '../lib/hooks';
import { useTip } from './ui';

const KIND: Record<string, string> = { actual: 'actual', budget: 'budget', revised: 'revised', projection: 'projected' };

/** Budget balance by year: deficits fall below the line in red, surpluses rise above it in gold. */
const BalanceChart: React.FC<{ highlight: string }> = ({ highlight }) => {
  const mounted = useMounted();
  const { el, bind } = useTip();
  const W = 640, H = 400, padT = 56, padB = 64, padL = 52, padR = 4;
  const min = -4300, max = 2000;
  const y = (v: number) => padT + ((max - v) / (max - min)) * (H - padT - padB);
  const zero = y(0);
  const n = FISCAL_PATH.length;
  const slot = (W - padL - padR) / n;
  const bw = Math.min(78, slot * 0.56);

  return (
    <figure style={{ margin: 0 }}>
      <svg className="balance" viewBox={`0 0 ${W} ${H}`} role="img"
        aria-label="Budget balance by year. 2025 actual deficit K2.9bn; 2026 budget deficit K1.6bn; 2027 budget surplus K250m; 2028 projected surplus K1.6bn.">
        <defs>
          <pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="7" height="7" fill="var(--c-gold)" opacity=".45" />
            <line x1="0" y1="0" x2="0" y2="7" stroke="var(--c-gold)" strokeWidth="3" />
          </pattern>
        </defs>
        {[-3000, -2000, -1000, 1000, 2000].map((g) => (
          <g key={g}>
            <line className="grid" x1={padL} x2={W} y1={y(g)} y2={y(g)} />
            <text className="lbl axis" x={padL - 8} y={y(g) + 4} textAnchor="end">{g > 0 ? '+' : '−'}K{Math.abs(g / 1000)}bn</text>
          </g>
        ))}
        <text className="lbl" x={padL - 8} y={zero + 4} textAnchor="end">K0</text>
        {FISCAL_PATH.map((d, i) => {
          const cx = padL + slot * i + slot / 2;
          const top = d.balance >= 0 ? y(d.balance) : zero;
          const h = Math.max(2, Math.abs(y(d.balance) - zero));
          const pos = d.balance >= 0;
          const isHi = d.key === highlight;
          const fill = d.kind === 'projection' ? 'url(#hatch)' : pos ? 'var(--c-surplus)' : 'var(--c-deficit)';
          const valY = pos ? top - 30 : top + h + 22;
          return (
            <g key={d.key} className="col" tabIndex={0}
              aria-label={`${d.label} ${KIND[d.kind]}: ${kinaSigned(d.balance)}, ${d.balancePctGdp}% of GDP`}
              {...bind(<><b>{d.label} ({KIND[d.kind]})</b>Revenue {kinaExact(d.revenue)}<br />Spending {kinaExact(d.expenditure)}<br />Balance {kinaExact(d.balance)} · {d.balancePctGdp}% of GDP{GDP_BASIS[d.key] ? <><br />GDP: {GDP_BASIS[d.key].source}</> : <><br />GDP: Treasury forecast</>}</>)}>
              <rect x={cx - slot / 2} y={padT - 20} width={slot} height={H - padT} fill="transparent" />
              <rect x={cx - bw / 2} y={top} width={bw} height={h} rx={4} fill={fill}
                stroke={d.kind === 'projection' ? 'var(--c-gold)' : 'none'} strokeDasharray="4 3"
                style={{
                  transformBox: 'view-box', transformOrigin: `0 ${zero}px`,
                  transform: mounted ? 'scaleY(1)' : 'scaleY(0)',
                  transition: `transform var(--dur-4) var(--ease-out) ${i * 90}ms`,
                  opacity: isHi || highlight === '' ? 1 : 0.55,
                }} />
              {isHi && pos && mounted && <rect className="ring" x={cx - bw / 2 - 4} y={top - 4} width={bw + 8} height={h + 8} rx={8} />}
              <text className={isHi ? 'val val-big' : 'val'} x={cx} y={valY + (isHi && !pos ? 6 : 0)} textAnchor="middle"
                style={{ opacity: mounted ? 1 : 0, transition: `opacity var(--dur-3) ${400 + i * 90}ms` }}>
                {kinaSigned(d.balance)}
              </text>
              <text className="lbl" x={cx} y={valY + (pos ? 17 : 18) + (isHi ? 4 : 0)} textAnchor="middle"
                style={{ opacity: mounted ? 1 : 0, transition: `opacity var(--dur-3) ${400 + i * 90}ms` }}>
                {d.balancePctGdp > 0 ? '+' : ''}{d.balancePctGdp}% GDP
              </text>
              <text className="val" x={cx} y={H - 30} textAnchor="middle" style={{ fontWeight: isHi ? 750 : 500 }}>{d.label}</text>
              <text className="lbl" x={cx} y={H - 12} textAnchor="middle">{KIND[d.kind]}</text>
            </g>
          );
        })}
        <line className="zero" x1={padL} x2={W} y1={zero} y2={zero} />
      </svg>
      {el}
    </figure>
  );
};

export default BalanceChart;
