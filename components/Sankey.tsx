import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useMounted } from '../lib/hooks';
import { kinaExact, kinaM, pct } from '../lib/format';
import { useTip } from './ui';

export type FlowGroup = { key: string; label: string; color: string; hatch?: boolean };
export type FlowNode = { id: string; label: string; value: number; group: string };

type Props = {
  left: FlowNode[]; right: FlowNode[]; groups: FlowGroup[];
  centerLabel: string; leftTotalLabel: string; rightTotalLabel: string;
};

const MIN_W = 760, H = 520, PAD_T = 56, PAD_B = 12, GAP = 8, NODE_W = 12, MID_W = 18, LABEL_W = 215, LINE = 34;

/** Spread label centres so two-line labels never overlap, keeping each as close to its node as possible. */
function spread(centres: number[], top: number, bottom: number): number[] {
  const y = [...centres];
  for (let i = 1; i < y.length; i++) y[i] = Math.max(y[i], y[i - 1] + LINE);
  if (y.length) y[y.length - 1] = Math.min(y[y.length - 1], bottom);
  for (let i = y.length - 2; i >= 0; i--) y[i] = Math.min(y[i], y[i + 1] - LINE);
  if (y.length) y[0] = Math.max(y[0], top);
  for (let i = 1; i < y.length; i++) y[i] = Math.max(y[i], y[i - 1] + LINE);
  return y;
}

const band = (x0: number, a0: number, b0: number, x1: number, a1: number, b1: number) => {
  const xm = (x0 + x1) / 2;
  return `M${x0},${a0}C${xm},${a0} ${xm},${a1} ${x1},${a1}L${x1},${b1}C${xm},${b1} ${xm},${b0} ${x0},${b0}Z`;
};

/**
 * Three-column Sankey: sources → budget → uses.
 * Band width is proportional to Kina. Identity is carried by direct labels;
 * colour only marks the group (tax, non-tax, grants…), with a legend in words.
 */
const Sankey: React.FC<Props> = ({ left, right, groups, centerLabel, leftTotalLabel, rightTotalLabel }) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(960);
  const [focus, setFocus] = useState<string | null>(null);
  const mounted = useMounted();
  const { el, bind, hide } = useTip();

  useLayoutEffect(() => {
    const node = wrapRef.current;
    if (!node) return;
    const ro = new ResizeObserver(([e]) => setWidth(Math.max(MIN_W, Math.round(e.contentRect.width))));
    ro.observe(node);
    return () => ro.disconnect();
  }, []);
  useEffect(() => { setFocus(null); hide(); }, [left, right]); // eslint-disable-line react-hooks/exhaustive-deps

  const g = useMemo(() => new Map(groups.map((x) => [x.key, x])), [groups]);
  const W = width;
  const total = Math.max(left.reduce((a, n) => a + n.value, 0), right.reduce((a, n) => a + n.value, 0));
  const maxNodes = Math.max(left.length, right.length);
  const k = (H - PAD_T - PAD_B - GAP * (maxNodes - 1)) / total;
  const xL = LABEL_W, xR = W - LABEL_W - NODE_W, xM = W / 2 - MID_W / 2;
  const midTop = PAD_T, midH = total * k;

  const layout = (nodes: FlowNode[]) => {
    const used = nodes.reduce((a, n) => a + n.value * k, 0) + GAP * (nodes.length - 1);
    let y = PAD_T + (H - PAD_T - PAD_B - used) / 2;
    let m = midTop + (midH - nodes.reduce((a, n) => a + n.value * k, 0)) / 2;
    return nodes.map((n) => {
      const h = n.value * k;
      const r = { ...n, y, h, my: m };
      y += h + GAP; m += h;
      return r;
    });
  };
  const L = layout(left), R = layout(right);
  const labelY = (ns: { y: number; h: number }[]) => spread(ns.map((n) => n.y + n.h / 2), PAD_T + 10, H - 18);
  const LY = labelY(L), RY = labelY(R);

  const active = (id: string) => !focus || focus === id || focus === 'mid';
  const fill = (grp: string) => (g.get(grp)?.hatch ? `url(#hatch-${grp})` : g.get(grp)?.color);
  const shareL = (v: number) => pct((v / left.reduce((a, n) => a + n.value, 0)) * 100, 0);
  const shareR = (v: number) => pct((v / right.reduce((a, n) => a + n.value, 0)) * 100, 0);

  const nodeProps = (id: string, label: string, body: React.ReactNode) => {
    const b = bind(body);
    return {
      tabIndex: 0, role: 'button', 'aria-label': label,
      onMouseEnter: () => setFocus(id), onFocus: () => setFocus(id), onBlur: () => setFocus(null),
      onMouseMove: b.onMouseMove, onMouseLeave: () => { b.onMouseLeave(); setFocus(null); },
    } as const;
  };

  return (
    <figure style={{ margin: 0 }}>
      <div className="legend" aria-hidden>
        {groups.map((x) => <span key={x.key}><i style={{ background: x.color, opacity: x.hatch ? 0.6 : 1 }} />{x.label}</span>)}
      </div>
      <div className="scroll sankey-wrap" ref={wrapRef}>
        <svg className={`sankey ${focus ? 'has-focus' : ''}`} width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="group"
          aria-label={`Flow of ${leftTotalLabel} into the budget and out to ${rightTotalLabel}`}>
          <defs>
            {groups.filter((x) => x.hatch).map((x) => (
              <pattern key={x.key} id={`hatch-${x.key}`} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <rect width="7" height="7" fill={x.color} opacity=".25" />
                <line x1="0" y1="0" x2="0" y2="7" stroke={x.color} strokeWidth="3" />
              </pattern>
            ))}
            <clipPath id="sankey-sweep">
              <rect x="0" y="0" height={H} width={mounted ? W : 0} className="sweep" />
            </clipPath>
          </defs>

          {/* Column headings */}
          <text className="sk-head" x={xL + NODE_W} y={22} textAnchor="end">{leftTotalLabel}</text>
          <text className="sk-head" x={xR} y={22}>{rightTotalLabel}</text>
          <text className="sk-mid" x={W / 2} y={22} textAnchor="middle">{centerLabel}</text>
          <text className="sk-sub" x={W / 2} y={40} textAnchor="middle">{kinaM(total)}</text>

          <g clipPath="url(#sankey-sweep)">
            {L.map((n) => (
              <path key={n.id} className={`sk-link ${active(n.id) ? 'on' : 'off'}`} d={band(xL + NODE_W, n.y, n.y + n.h, xM, n.my, n.my + n.h)}
                fill={fill(n.group)} {...nodeProps(n.id, `${n.label}: ${kinaM(n.value)}, ${shareL(n.value)} of ${leftTotalLabel.toLowerCase()}`,
                  <><b>{n.label} → {centerLabel}</b>{kinaExact(n.value)} · {shareL(n.value)} of {leftTotalLabel.toLowerCase()}</>)} />
            ))}
            {R.map((n) => (
              <path key={n.id} className={`sk-link ${active(n.id) ? 'on' : 'off'}`} d={band(xM + MID_W, n.my, n.my + n.h, xR, n.y, n.y + n.h)}
                fill={fill(n.group)} {...nodeProps(n.id, `${n.label}: ${kinaM(n.value)}, ${shareR(n.value)} of ${rightTotalLabel.toLowerCase()}`,
                  <><b>{centerLabel} → {n.label}</b>{kinaExact(n.value)} · {shareR(n.value)} of {rightTotalLabel.toLowerCase()}</>)} />
            ))}
          </g>

          {/* Nodes */}
          <rect className="sk-mid-node" x={xM} y={midTop} width={MID_W} height={midH} rx={3}
            {...nodeProps('mid', `${centerLabel}: ${kinaM(total)}`, <><b>{centerLabel}</b>{kinaExact(total)}</>)} />
          {L.map((n, i) => (
            <g key={n.id} className={`sk-node ${active(n.id) ? 'on' : 'off'}`}>
              <rect x={xL} y={n.y} width={NODE_W} height={Math.max(2, n.h)} rx={2} fill={g.get(n.group)?.color} />
              {Math.abs(LY[i] - (n.y + n.h / 2)) > 3 && <path className="sk-leader" d={`M${xL - 4},${n.y + n.h / 2}L${xL - 10},${LY[i]}`} />}
              <text className="sk-label" x={xL - 12} y={LY[i] - 3} textAnchor="end">{n.label}</text>
              <text className="sk-value" x={xL - 12} y={LY[i] + 13} textAnchor="end">{kinaM(n.value)} · {shareL(n.value)}</text>
            </g>
          ))}
          {R.map((n, i) => (
            <g key={n.id} className={`sk-node ${active(n.id) ? 'on' : 'off'}`}>
              <rect x={xR} y={n.y} width={NODE_W} height={Math.max(2, n.h)} rx={2} fill={g.get(n.group)?.color} />
              {Math.abs(RY[i] - (n.y + n.h / 2)) > 3 && <path className="sk-leader" d={`M${xR + NODE_W + 4},${n.y + n.h / 2}L${xR + NODE_W + 10},${RY[i]}`} />}
              <text className="sk-label" x={xR + NODE_W + 12} y={RY[i] - 3}>{n.label}</text>
              <text className="sk-value" x={xR + NODE_W + 12} y={RY[i] + 13}>{kinaM(n.value)} · {shareR(n.value)}</text>
            </g>
          ))}
        </svg>
      </div>
      {el}

      <details className="sk-table">
        <summary>Show these flows as a table</summary>
        <div className="scroll">
          <table className="data">
            <thead><tr><th>From</th><th>To</th><th className="r">Kina</th><th className="r">Share</th></tr></thead>
            <tbody>
              {left.map((n) => <tr key={n.id}><td>{n.label}</td><td>{centerLabel}</td><td className="r">{kinaExact(n.value)}</td><td className="r">{shareL(n.value)}</td></tr>)}
              {right.map((n) => <tr key={n.id}><td>{centerLabel}</td><td>{n.label}</td><td className="r">{kinaExact(n.value)}</td><td className="r">{shareR(n.value)}</td></tr>)}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
};

export default Sankey;
