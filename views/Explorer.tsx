import React, { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Copy, Download, Search } from 'lucide-react';
import { SourceKind, SourceTag, Toast } from '../components/ui';
import { EXPENDITURE, PERIODS, PRIORITIES_2027, PROVINCES_2027, REVENUE, SECTORS_2027, SECTOR_DETAIL_2027, UNASSIGNED_DETAIL_2027, provinceTransfers } from '../data/budget2027';
import { BUDGET_DATA } from '../constants';
import { change, toCsv } from '../lib/format';

type Row = { name: string; group: string; source: SourceKind; cells: (number | null)[] };
type Dataset = { key: string; label: string; unit: string; cols: string[]; rows: Row[] };

const p = PERIODS.map((x) => x.label);
const r1 = (n: number) => Math.round(n * 10) / 10;
const provName = (id: string) => BUDGET_DATA.find((b) => b.id === id)?.name ?? id;

const DATASETS: Dataset[] = [
  { key: 'rev', label: 'Revenue', unit: 'K million', cols: p,
    rows: REVENUE.map((r) => ({ name: r.name, group: r.group, source: r.derived ? 'derived' : 'official', cells: PERIODS.map((x) => r.values[x.key]) })) },
  { key: 'exp', label: 'Spending by type', unit: 'K million', cols: p,
    rows: EXPENDITURE.map((r) => ({ name: r.name, group: r.group, source: r.derived ? 'derived' : 'official', cells: PERIODS.map((x) => r.values[x.key]) })) },
  { key: 'sec', label: 'Spending by sector (2027)', unit: 'K million',
    cols: ['Wages', 'Goods & services', 'GoPNG capital', 'Donor grants', 'Loans', '2027 total', '2026 implied'],
    rows: [
      ...SECTORS_2027.map((s) => {
        const f = SECTOR_DETAIL_2027[s.id];
        return { name: s.name, group: 'Sector', source: 'official' as SourceKind, cells: [f.coe, f.gs, f.gopng, f.grants, f.loans, s.total, s.prev ?? null] };
      }),
      ...UNASSIGNED_DETAIL_2027.map((u) => ({ name: u.name, group: 'Not assigned to a sector', source: 'official' as SourceKind,
        cells: [null, null, null, null, null, u.amount, null] })),
    ] },
  { key: 'named', label: 'Named sector allocations (2027)', unit: 'K million', cols: ['2027'],
    rows: SECTORS_2027.flatMap((s) => SECTOR_DETAIL_2027[s.id].named.map((n) => ({
      name: n.name, group: `${s.name} · ${n.group}`, source: 'official' as SourceKind, cells: [n.amount] }))) },
  { key: 'pri', label: 'Named priorities (2027)', unit: 'K million', cols: ['2027'],
    rows: PRIORITIES_2027.map((x) => ({ name: x.name, group: x.area, source: 'new', cells: [x.amount] })) },
  { key: 'prov', label: 'Provincial transfers (2027)', unit: 'K million', cols: ['Staffing', 'Function grants', 'GST share', 'Royalties', 'Bookmakers', 'Total transfers', 'Own-source'],
    rows: PROVINCES_2027.map((x) => ({ name: provName(x.id), group: 'Province', source: 'official',
      cells: [x.staffing, x.function, x.gst, x.royalties, x.bookmakers, provinceTransfers(x), x.ownSource].map((n) => r1(n / 1e6)) })) },
  { key: 'legacy', label: 'Earlier 2024–26 estimates', unit: 'K million', cols: ['2024', '2025', '2026'],
    rows: BUDGET_DATA.map((b) => ({ name: b.name, group: b.category + (b.parentId ? ` · ${BUDGET_DATA.find((x) => x.id === b.parentId)?.name}` : ''), source: 'legacy',
      cells: [b.allocation2024, b.allocation2025, b.allocation2026].map((n) => r1(n / 1e6)) })) },
];

const Explorer: React.FC = () => {
  const [dsKey, setDsKey] = useState('rev');
  const [q, setQ] = useState('');
  const [sort, setSort] = useState<{ col: number; dir: 1 | -1 }>({ col: -2, dir: -1 });
  const [toast, setToast] = useState<string | null>(null);
  const ds = DATASETS.find((d) => d.key === dsKey)!;
  const showChange = ds.cols.length === 4 && ds.cols === p;
  const cols = showChange ? [...ds.cols, 'Change vs 2026 supp.'] : ds.cols;

  const rows = useMemo(() => {
    const term = q.trim().toLowerCase();
    let rs = ds.rows.map((r) => ({ ...r, cells: showChange ? [...r.cells, r.cells[2] ? r1(change(r.cells[3]!, r.cells[2]!)) : null] : r.cells }))
      .filter((r) => !term || r.name.toLowerCase().includes(term) || r.group.toLowerCase().includes(term));
    if (sort.col === -1) rs = rs.sort((a, b) => sort.dir * (a.name < b.name ? 1 : -1));
    else if (sort.col >= 0) rs = rs.sort((a, b) => sort.dir * ((a.cells[sort.col] ?? -Infinity) - (b.cells[sort.col] ?? -Infinity)));
    return rs;
  }, [ds, q, sort, showChange]);

  const csv = () => toCsv([['Item', 'Group', 'Source', ...cols.map((c, i) => (showChange && i === cols.length - 1 ? c + ' (%)' : `${c} (${ds.unit})`))],
    ...rows.map((r) => [r.name, r.group, r.source, ...r.cells.map((c) => (c ?? ''))])]);
  const flash = (m: string) => { setToast(m); setTimeout(() => setToast(null), 2200); };
  const copy = async () => { try { await navigator.clipboard.writeText(csv()); flash(`Copied ${rows.length} rows`); } catch { flash('Copy was blocked by the browser'); } };
  const download = () => {
    try {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([csv()], { type: 'text/csv' }));
      a.download = `png-budget-${ds.key}.csv`; a.click();
      flash('Download started');
    } catch { flash('Download was blocked; use Copy instead'); }
  };
  const th = (label: string, i: number) => (
    <th key={label} className={i >= 0 ? 'r' : undefined} aria-sort={sort.col === i ? (sort.dir === 1 ? 'ascending' : 'descending') : 'none'}>
      <button onClick={() => setSort({ col: i, dir: sort.col === i ? (-sort.dir as 1 | -1) : -1 })}>
        {label}{sort.col === i && (sort.dir === 1 ? <ArrowUp size={14} /> : <ArrowDown size={14} />)}
      </button>
    </th>
  );
  const fmt = (n: number | null, i: number) => n === null ? '—' : showChange && i === cols.length - 1
    ? `${n > 0 ? '+' : ''}${n.toFixed(1)}%` : n.toLocaleString('en-PG', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

  return (
    <div className="view wrap">
      <p className="eyebrow reveal">Data explorer</p>
      <h1 className="title reveal" style={{ '--i': 1 } as React.CSSProperties}>Every figure in this dashboard, searchable and downloadable</h1>
      <p className="lede reveal" style={{ '--i': 2 } as React.CSSProperties}>
        Pick a table, search it, sort any column, then copy or download it as CSV. Figures are Kina million. Tags show where each line comes from.
      </p>

      <div className="chips reveal" role="group" aria-label="Table" style={{ '--i': 3, margin: 'var(--sp-6) 0 var(--sp-4)' } as React.CSSProperties}>
        {DATASETS.map((d) => (
          <button key={d.key} className="chip" aria-pressed={dsKey === d.key} onClick={() => { setDsKey(d.key); setSort({ col: -2, dir: -1 }); }}>{d.label}</button>
        ))}
      </div>
      <div className="toolbar">
        <label className="field">
          <Search size={18} aria-hidden />
          <span className="sr-only">Search</span>
          <input id="explorer-search" type="search" placeholder={`Search ${ds.rows.length} lines (press / to focus)`} value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <button className="btn" onClick={copy}><Copy size={16} aria-hidden /> Copy CSV</button>
        <button className="btn btn-primary" onClick={download}><Download size={16} aria-hidden /> Download CSV</button>
      </div>
      <p className="small muted" aria-live="polite" style={{ marginBottom: 'var(--sp-3)' }}>{rows.length} of {ds.rows.length} lines</p>

      <div className="scroll" style={{ maxHeight: '70vh' }}>
        <table className="data">
          <thead><tr>{th('Item', -1)}{cols.map((c, i) => th(c, i))}</tr></thead>
          <tbody>
            {rows.map((r, idx) => (
              <tr key={r.name + r.group + idx}>
                <td>
                  <div style={{ fontWeight: 500 }}>{r.name}</div>
                  <div className="xsmall muted" style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap', marginTop: 2 }}>{r.group} <SourceTag kind={r.source} /></div>
                </td>
                {r.cells.map((c, i) => <td key={i} className="r">{fmt(c, i)}</td>)}
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={cols.length + 1} className="muted">No lines match “{q}”. Try another word, or pick a different table above.</td></tr>}
          </tbody>
        </table>
      </div>
      <Toast msg={toast} />
    </div>
  );
};

export default Explorer;
