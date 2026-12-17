import React, { useMemo } from 'react';
import { MAP_VIEWBOX, PROVINCE_SHAPES } from '../data/provinceShapes';
import { useMounted } from '../lib/hooks';
import { useTip } from './ui';

export type MapDatum = { id: string; name: string; value: number | null; label: string; partial?: boolean };

const STEPS = ['var(--seq-1)', 'var(--seq-2)', 'var(--seq-3)', 'var(--seq-4)', 'var(--seq-5)'];

/** Quantile breaks so each colour step holds roughly the same number of provinces. */
export function quantileBreaks(values: number[], k = 5): number[] {
  const s = [...values].sort((a, b) => a - b);
  return Array.from({ length: k - 1 }, (_, i) => s[Math.floor(((i + 1) * s.length) / k)]);
}

type Props = {
  data: MapDatum[]; selected: string | null; hover: string | null;
  onSelect: (id: string) => void; onHover: (id: string | null) => void;
  format: (n: number) => string; measureLabel: string;
};

const ProvinceMap: React.FC<Props> = ({ data, selected, hover, onSelect, onHover, format, measureLabel }) => {
  const mounted = useMounted();
  const { el, bind } = useTip();
  const byId = useMemo(() => new Map(data.map((d) => [d.id, d])), [data]);
  const vals = data.filter((d) => d.value !== null && !d.partial).map((d) => d.value as number);
  const breaks = quantileBreaks(vals);
  const color = (v: number | null) => {
    if (v === null) return 'var(--c-surface-2)';
    let i = 0;
    while (i < breaks.length && v >= breaks[i]) i++;
    return STEPS[i];
  };
  const ncd = PROVINCE_SHAPES.find((s) => s.id === 'PROV-01');

  return (
    <figure style={{ margin: 0 }}>
      <svg className={`map ${hover ? 'has-hover' : ''}`} viewBox={MAP_VIEWBOX} role="group" aria-label={`Map of provinces coloured by ${measureLabel}`}>
        <defs>
          <pattern id="partial" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="8" height="8" fill="var(--c-surface-2)" />
            <line x1="0" y1="0" x2="0" y2="8" stroke="var(--c-line-strong)" strokeWidth="3" />
          </pattern>
        </defs>
        {PROVINCE_SHAPES.map((s, i) => {
          const d = byId.get(s.id);
          const fill = !mounted ? 'var(--c-surface-2)' : d?.partial ? 'url(#partial)' : color(d?.value ?? null);
          const text = d ? `${d.name}: ${d.value === null ? 'no data' : format(d.value)}${d.partial ? ' (partial data)' : ''}` : s.id;
          return (
            <path key={s.id} d={s.d} fill={fill} tabIndex={0} role="button"
              className={`${selected === s.id ? 'is-selected' : ''} ${hover === s.id ? 'is-hover' : ''}`}
              style={{ transitionDelay: `${i * 18}ms` }}
              aria-label={text} aria-pressed={selected === s.id}
              onClick={() => onSelect(s.id)}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(s.id); } }}
              onMouseEnter={() => onHover(s.id)} onFocus={() => onHover(s.id)} onBlur={() => onHover(null)}
              {...(() => { const b = bind(<><b>{d?.name}</b>{d?.label}</>); return { onMouseMove: b.onMouseMove, onMouseLeave: () => { b.onMouseLeave(); onHover(null); } }; })()}
            />
          );
        })}
        {ncd && <>
          <circle className="pin" cx={ncd.cx} cy={ncd.cy} r={5} />
          <text className="pin-label" x={ncd.cx + 9} y={ncd.cy + 4}>Port Moresby</text>
        </>}
      </svg>
      <figcaption className="scale" style={{ marginTop: 'var(--sp-3)' }}>
        <span>Lower</span>
        <span className="scale-steps" aria-hidden>{STEPS.map((c) => <span key={c} style={{ background: c }} />)}</span>
        <span>Higher {measureLabel}</span>
        <span aria-hidden style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginLeft: 'var(--sp-3)' }}>
          <svg width="22" height="12"><rect width="22" height="12" fill="url(#partial)" rx="2" /></svg> Partial data
        </span>
      </figcaption>
      <p className="xsmall muted" style={{ marginTop: 'var(--sp-2)' }}>Boundaries: geoBoundaries (CC BY 4.0).</p>
      {el}
    </figure>
  );
};

export default ProvinceMap;
