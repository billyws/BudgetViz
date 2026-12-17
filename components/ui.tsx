import React, { createContext, useContext, useEffect, useId, useRef, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, Minus, Info, ChevronDown } from 'lucide-react';
import { GLOSSARY, Period } from '../data/budget2027';
import { useMounted, useTween } from '../lib/hooks';
import { change, kinaExact, kinaM, pct } from '../lib/format';

/* ------------------------------------------------------------------ Year context */

export type Year = 2026 | 2027;
export type YearCtx = { year: Year; cur: Period; cmp: Period; curLabel: string; cmpLabel: string };
export const yearInfo = (year: Year): YearCtx =>
  year === 2027
    ? { year, cur: '2027B', cmp: '2026S', curLabel: '2027 Budget', cmpLabel: '2026 Supplementary' }
    : { year, cur: '2026B', cmp: '2025A', curLabel: '2026 Budget', cmpLabel: '2025 Actual' };
export const YearContext = createContext<YearCtx>(yearInfo(2027));
export const useYear = () => useContext(YearContext);

/* ------------------------------------------------------------------ Source tags */

export type SourceKind = 'official' | 'derived' | 'legacy' | 'new';
const TAG_TEXT: Record<SourceKind, string> = { official: 'Treasury', derived: 'Derived', legacy: 'Earlier estimate', new: 'New in 2027' };
const TAG_TITLE: Record<SourceKind, string> = {
  official: 'Printed in the Treasury budget papers.',
  derived: 'Computed from printed Treasury totals; not printed as a line itself.',
  legacy: 'From the earlier 2026 edition of this dashboard; not reconciled to Treasury tables.',
  new: 'Announced in the 2027 Budget.',
};
export const SourceTag: React.FC<{ kind: SourceKind; title?: string }> = ({ kind, title }) => (
  <span className={`tag tag-${kind}`} title={title ?? TAG_TITLE[kind]}>{TAG_TEXT[kind]}</span>
);

/* ------------------------------------------------------------------ Delta */

export const Delta: React.FC<{ cur: number; prev: number; good?: 'up' | 'down' | 'none'; suffix?: string }> = ({ cur, prev, good = 'none', suffix }) => {
  const c = change(cur, prev);
  if (!isFinite(c)) return null;
  const dir = Math.abs(c) < 0.05 ? 'flat' : c > 0 ? 'up' : 'down';
  const tone = good === 'none' || dir === 'flat' ? 'flat' : (dir === good ? 'up' : 'down');
  const Icon = dir === 'up' ? ArrowUpRight : dir === 'down' ? ArrowDownRight : Minus;
  return (
    <span className={`delta ${tone}`}>
      <Icon size={14} aria-hidden />
      <span>{dir === 'up' ? '+' : ''}{pct(c)}</span>
      {suffix && <span className="sr-only"> {suffix}</span>}
    </span>
  );
};

/* ------------------------------------------------------------------ Info tip (glossary) */

export const InfoTip: React.FC<{ term: keyof typeof GLOSSARY | string; text?: string }> = ({ term, text }) => {
  const [open, setOpen] = useState(false);
  const id = useId();
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent && e.key !== 'Escape') return;
      if (e instanceof MouseEvent && ref.current?.contains(e.target as Node)) return;
      setOpen(false);
    };
    document.addEventListener('keydown', close);
    document.addEventListener('click', close);
    return () => { document.removeEventListener('keydown', close); document.removeEventListener('click', close); };
  }, [open]);
  return (
    <span className="infotip" ref={ref} onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button type="button" aria-label={`What is ${term}?`} aria-describedby={open ? id : undefined} aria-expanded={open}
        onClick={() => setOpen((o) => !o)} onFocus={() => setOpen(true)} onBlur={() => setOpen(false)}>
        <Info size={15} aria-hidden />
      </button>
      {open && <span role="tooltip" id={id}><b>{term}. </b>{text ?? GLOSSARY[term]}</span>}
    </span>
  );
};

/* ------------------------------------------------------------------ KPI with count-up */

type KpiProps = {
  label: React.ReactNode; value: number; format?: (n: number) => string;
  prev?: number; good?: 'up' | 'down' | 'none'; foot?: React.ReactNode; tone?: 'brand' | 'gold'; i?: number;
};
export const Kpi: React.FC<KpiProps> = ({ label, value, format = (n) => kinaM(n), prev, good, foot, tone, i = 0 }) => {
  const shown = useTween(value);
  return (
    <div className={`kpi reveal ${tone ? 'is-' + tone : ''}`} style={{ '--i': i } as React.CSSProperties}>
      <div className="kpi-label">{label}</div>
      <div className="kpi-value" aria-hidden>{format(shown)}</div>
      <div className="sr-only">{format(value)}</div>
      <div className="kpi-foot">
        {prev !== undefined && <Delta cur={value} prev={prev} good={good} />}
        {foot}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ Floating tooltip */

export function useTip() {
  const [tip, setTip] = useState<{ x: number; y: number; body: React.ReactNode } | null>(null);
  const bind = (body: React.ReactNode) => ({
    onMouseMove: (e: React.MouseEvent) => setTip({ x: e.clientX, y: e.clientY, body }),
    onMouseLeave: () => setTip(null),
  });
  const el = tip ? <div className="tip" role="presentation" style={{ left: tip.x, top: tip.y }}>{tip.body}</div> : null;
  return { el, bind, hide: () => setTip(null) };
}

/* ------------------------------------------------------------------ Bar list */

export type BarItem = {
  id: string; label: string; value: number; prev?: number;
  /** two-part bar: share of `value` drawn in the second colour */
  split?: number;
  tag?: SourceKind; tagTitle?: string;
  detail?: React.ReactNode; children?: BarItem[];
  /** extra content shown after the children when expanded */
  after?: React.ReactNode;
};
type BarListProps = {
  items: BarItem[]; max?: number; prevLabel?: string; curLabel?: string;
  splitLabels?: [string, string]; good?: 'up' | 'down' | 'none';
  format?: (n: number) => string; expandable?: boolean; showShare?: number;
};

export const BarList: React.FC<BarListProps> = ({ items, max, prevLabel, curLabel, splitLabels, good = 'none', format = kinaM, expandable, showShare }) => {
  const mounted = useMounted();
  const [open, setOpen] = useState<string | null>(null);
  const { el, bind } = useTip();
  const top = max ?? Math.max(...items.map((d) => Math.max(d.value, d.prev ?? 0)), 1);

  const row = (d: BarItem, idx: number, nested = false) => {
    const w = mounted ? (d.value / top) * 100 : 0;
    const pw = d.prev !== undefined ? (d.prev / top) * 100 : null;
    const hasMore = expandable && (d.detail || d.after || (d.children && d.children.length));
    const isOpen = open === d.id;
    const Tag: any = hasMore ? 'button' : 'div';
    const tipBody = (
      <>
        <b>{d.label}</b>
        {curLabel ?? 'Value'}: {kinaExact(d.value)}
        {d.prev !== undefined && <><br />{prevLabel ?? 'Previous'}: {kinaExact(d.prev)}</>}
        {d.split !== undefined && splitLabels && <><br />{splitLabels[1]}: {kinaExact(d.split)}</>}
      </>
    );
    return (
      <div key={d.id} style={{ '--i': idx } as React.CSSProperties}>
        <Tag className="bar-row" type={hasMore ? 'button' : undefined}
          aria-expanded={hasMore ? isOpen : undefined}
          onClick={hasMore ? () => setOpen(isOpen ? null : d.id) : undefined}
          {...bind(tipBody)}>
          <span className="bar-name">
            {hasMore && <ChevronDown size={15} aria-hidden style={{ transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform var(--dur-2) var(--ease-out)' }} />}
            {d.label}
            {d.tag && d.tag !== 'official' && <SourceTag kind={d.tag} title={d.tagTitle} />}
          </span>
          <span className="bar-val">
            {format(d.value)}
            {showShare ? <span className="muted xsmall"> · {pct((d.value / showShare) * 100, 0)}</span> : null}
            {d.prev !== undefined && d.prev > 0 && <Delta cur={d.value} prev={d.prev} good={good} />}
          </span>
          <span className="bar-track" aria-hidden>
            <span className="bar-fill" style={{ width: `${w}%`, '--i': idx } as React.CSSProperties}>
              {d.split !== undefined && d.value > 0 && <>
                <span className="seg-a" style={{ flex: `0 0 calc(${(1 - d.split / d.value) * 100}% - 1px)` }} />
                <span className="seg-b" style={{ flex: '1 1 auto' }} />
              </>}
            </span>
            {pw !== null && <span className="bar-prev" style={{ width: `${mounted ? pw : 0}%`, '--i': idx } as React.CSSProperties} />}
          </span>
        </Tag>
        {isOpen && (
          <div className="subbars">
            {d.detail && <div className="small muted" style={{ marginBottom: 'var(--sp-2)' }}>{d.detail}</div>}
            {d.children && d.children.length > 0 &&
              <BarList items={d.children} prevLabel={prevLabel} curLabel={curLabel} good={good} format={format}
                expandable={expandable} showShare={showShare ? d.value : undefined} />}
            {d.after}
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      {(splitLabels || (prevLabel && items.some((d) => d.prev !== undefined))) && (
        <div className="legend" aria-hidden>
          {splitLabels ? <>
            <span><i style={{ background: 'var(--c-bar)' }} />{splitLabels[0]}</span>
            <span><i style={{ background: 'var(--c-bar-alt)' }} />{splitLabels[1]}</span>
          </> : <span><i style={{ background: 'var(--c-bar)' }} />{curLabel}</span>}
          {prevLabel && <span><i className="tick" />{prevLabel}</span>}
        </div>
      )}
      <div className="bars">{items.map((d, i) => row(d, i))}</div>
      {el}
    </>
  );
};

/* ------------------------------------------------------------------ Composition strip */

export const Strip: React.FC<{ parts: { label: string; value: number; color: string; ink: string }[] }> = ({ parts }) => {
  const mounted = useMounted();
  const total = parts.reduce((a, p) => a + p.value, 0);
  return (
    <div className="strip" role="img" aria-label={parts.map((p) => `${p.label} ${pct((p.value / total) * 100, 0)}`).join(', ')}>
      {parts.map((p, i) => (
        <div key={p.label} style={{ flexGrow: mounted ? p.value : i === 0 ? 1 : 0, flexBasis: 0, background: p.color, color: p.ink }}
          title={`${p.label}: ${kinaExact(p.value)}`}>
          {p.value / total > 0.09 ? `${p.label} ${pct((p.value / total) * 100, 0)}` : ''}
        </div>
      ))}
    </div>
  );
};

export const Toast: React.FC<{ msg: string | null }> = ({ msg }) => msg ? <div className="toast" role="status">{msg}</div> : null;
