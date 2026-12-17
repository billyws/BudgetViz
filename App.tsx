import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowRightLeft, BadgePercent, Coins, LayoutDashboard, Map as MapIcon, Table, Users } from 'lucide-react';
import Brief from './views/Brief';
import Overview from './views/Overview';
import Revenue from './views/Revenue';
import Spending from './views/Spending';
import Provinces from './views/Provinces';
import Changes from './views/Changes';
import Explorer from './views/Explorer';
import { Year, YearContext, yearInfo } from './components/ui';
import { useHashRoute, useStoredState } from './lib/hooks';
import { KPMG_2027, PWC_2027, TREASURY_2027_VOL1 } from './data/budget2027';
import { KPMG_REPORT_URL, TREASURY_URL } from './constants';

const ROUTES = ['brief', 'overview', 'revenue', 'spending', 'provinces', 'changes', 'explorer'] as const;
type Route = (typeof ROUTES)[number];
const NAV: { r: Route; label: string; short: string; icon: any }[] = [
  { r: 'brief', label: 'In brief', short: 'Brief', icon: Users },
  { r: 'overview', label: 'Overview', short: 'Overview', icon: LayoutDashboard },
  { r: 'revenue', label: 'Revenue', short: 'Revenue', icon: Coins },
  { r: 'spending', label: 'Spending', short: 'Spending', icon: ArrowRightLeft },
  { r: 'provinces', label: 'Provinces', short: 'Provinces', icon: MapIcon },
  { r: 'changes', label: 'What changes in 2027', short: 'Changes', icon: BadgePercent },
  { r: 'explorer', label: 'Data explorer', short: 'Data', icon: Table },
];

const App: React.FC = () => {
  const [route, go] = useHashRoute(ROUTES, 'brief');
  const [year, setYear] = useStoredState<Year>('budgetviz.year', 2027);
  const tabsRef = useRef<HTMLElement>(null);
  const [ink, setInk] = useState({ x: 0, w: 0 });

  // Sliding underline under the active tab
  useLayoutEffect(() => {
    const place = () => {
      const el = tabsRef.current?.querySelector<HTMLElement>('[aria-current="page"]');
      if (el) { setInk({ x: el.offsetLeft, w: el.offsetWidth }); el.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [route]);

  useEffect(() => { window.scrollTo({ top: 0 }); document.title = `${NAV.find((n) => n.r === route)!.label} · PNG Budget ${year}`; }, [route, year]);

  // Keyboard: 1–7 switch views, Y toggles year, / searches the data
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.metaKey || e.ctrlKey || e.altKey || /input|textarea|select/i.test(t.tagName)) return;
      const n = Number(e.key);
      if (n >= 1 && n <= NAV.length) go(NAV[n - 1].r);
      else if (e.key.toLowerCase() === 'y') setYear(year === 2027 ? 2026 : 2027);
      else if (e.key === '/') { e.preventDefault(); go('explorer'); setTimeout(() => document.getElementById('explorer-search')?.focus(), 60); }
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, [go, year, setYear]);

  const View = { brief: Brief, overview: Overview, revenue: Revenue, spending: Spending, provinces: Provinces, changes: Changes, explorer: Explorer }[route];

  return (
    <YearContext.Provider value={yearInfo(year)}>
      <a className="skip" href="#main">Skip to content</a>
      <header className="band">
        <div className="wrap topbar">
          <a className="brand" href="#brief" onClick={(e) => { e.preventDefault(); go('brief'); }} aria-label="PNG Budget, in brief">
            <span className="brand-mark" aria-hidden>K</span>
            <span>
              <span className="brand-name" style={{ display: 'block' }}>PNG National Budget</span>
              <span className="brand-sub">BudgetViz · independent visual guide</span>
            </span>
          </a>
          <span className="yearswitch-label" id="year-label">Budget year</span>
          <div className="yearswitch" role="group" aria-labelledby="year-label">
            <span className="thumb" aria-hidden style={{ transform: `translateX(${year === 2027 ? '100%' : '0'})` }} />
            <button aria-pressed={year === 2026} onClick={() => setYear(2026)}>2026</button>
            <button aria-pressed={year === 2027} onClick={() => setYear(2027)}>2027</button>
          </div>
        </div>
      </header>

      <div className="tabs-bar">
        <nav className="wrap tabs" ref={tabsRef} aria-label="Sections">
          {NAV.map((n, i) => (
            <a key={n.r} className="tab" href={`#${n.r}`} aria-current={route === n.r ? 'page' : undefined}
              onClick={(e) => { e.preventDefault(); go(n.r); }}>
              <n.icon size={18} aria-hidden />
              <span className="tab-text-long">{n.label}</span>
              <span className="tab-text-short">{n.short}</span>
              <kbd aria-hidden>{i + 1}</kbd>
            </a>
          ))}
          <span className="tab-ink" aria-hidden style={{ width: ink.w, transform: `translateX(${ink.x}px)` }} />
        </nav>
      </div>

      <main id="main" tabIndex={-1}>
        <div key={route}><View go={go} /></div>
      </main>

      <footer className="foot">
        <div className="wrap cols">
          <div>
            <h2>Sources</h2>
            <ul>
              <li><a href={TREASURY_2027_VOL1} target="_blank" rel="noreferrer">Treasury, 2027 National Budget, Volume 1</a></li>
              <li><a href={KPMG_2027} target="_blank" rel="noreferrer">KPMG PNG, 2027 Budget summary</a></li>
              <li><a href={PWC_2027} target="_blank" rel="noreferrer">PwC PNG, 2027 Budget insights</a></li>
              <li><a href={KPMG_REPORT_URL} target="_blank" rel="noreferrer">KPMG PNG, 2026 Budget review</a></li>
              <li><a href={TREASURY_URL} target="_blank" rel="noreferrer">Department of Treasury</a></li>
            </ul>
          </div>
          <div>
            <h2>How to read the tags</h2>
            <p><b>Treasury</b>: printed in the budget papers. <b>Derived</b>: computed from printed totals so charts add up. <b>Earlier estimate</b>: carried over from the 2026 edition of this dashboard and not reconciled to Treasury tables.</p>
          </div>
          <div>
            <h2>Shortcuts</h2>
            <p>1–7 switch sections · Y switches year · / searches the data. Province boundaries: geoBoundaries (CC BY 4.0).</p>
            <p style={{ marginTop: 'var(--sp-3)', opacity: .8 }}>An independent visualisation of public budget papers, not an official government publication.</p>
          </div>
        </div>
      </footer>
    </YearContext.Provider>
  );
};

export default App;
