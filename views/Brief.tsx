import React, { useMemo, useState } from 'react';
import {
  ArrowRight, BookOpen, Droplets, GraduationCap, HandCoins, HeartPulse, Home, Info, Landmark,
  Layers, MapPin, Receipt, Shield, Sprout, Truck,
} from 'lucide-react';
import { useYear } from '../components/ui';
import {
  FISCAL_PATH, NSO_GDP, NSO_GDP_LATEST, POPULATION_2024, gdpPerPerson, PRIORITIES_2027, REVENUE, SECTORS_2027, SECTOR_UNASSIGNED_2027, WORKFORCE_2027,
} from '../data/budget2027';
import { kinaM } from '../lib/format';
import { useMounted, useTween } from '../lib/hooks';

/* ---------------------------------------------------------------- helpers */

const perPerson = (m: number) => (m * 1e6) / POPULATION_2024;
const kinaWhole = (k: number) => `K${Math.round(k).toLocaleString('en-PG')}`;
const sec = (id: string) => SECTORS_2027.find((s) => s.id === id)!;
const pri = (start: string) => PRIORITIES_2027.find((p) => p.name.startsWith(start))!.amount;
const rev = (...ids: string[]) => ids.reduce((a, id) => a + REVENUE.find((r) => r.id === id)!.values['2027B'], 0);

/** Round shares to whole numbers that still add up to exactly 100. */
function toHundred(values: number[]): number[] {
  const total = values.reduce((a, b) => a + b, 0);
  const raw = values.map((v) => (v / total) * 100);
  const out = raw.map(Math.floor);
  let left = 100 - out.reduce((a, b) => a + b, 0);
  raw.map((r, i) => [r - Math.floor(r), i] as const).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (left > 0) { out[i]++; left--; } });
  return out;
}

/* ---------------------------------------------------------------- where every K100 goes */

type Cat = { id: string; name: string; value: number; color: string; icon: any; essential?: boolean };
const SPEND: Cat[] = [
  { id: 'edu', name: 'Schools & education', value: sec('S-EDU').total, color: 'var(--cat-1)', icon: GraduationCap, essential: true },
  { id: 'hlt', name: 'Health & hospitals', value: sec('S-HLT').total, color: 'var(--cat-2)', icon: HeartPulse, essential: true },
  { id: 'trn', name: 'Roads, airports & ships', value: sec('S-TRN').total, color: 'var(--cat-3)', icon: Truck, essential: true },
  { id: 'law', name: 'Police, courts & safety', value: sec('S-LAW').total, color: 'var(--cat-4)', icon: Shield, essential: true },
  { id: 'utl', name: 'Water, power & community', value: sec('S-UTL').total + sec('S-COM').total, color: 'var(--cat-5)', icon: Droplets, essential: true },
  { id: 'eco', name: 'Farming, business & jobs', value: sec('S-ECO').total, color: 'var(--cat-6)', icon: Sprout, essential: true },
  { id: 'prv', name: 'Provinces & districts', value: sec('S-PRV').total, color: 'var(--cat-7)', icon: MapPin },
  { id: 'adm', name: 'Running the government', value: sec('S-ADM').total, color: 'var(--cat-n1)', icon: Landmark },
  { id: 'crs', name: 'Programs across government', value: sec('S-CROSS').total, color: 'var(--cat-n2)', icon: Layers },
  { id: 'int', name: 'Debt interest & other payments', value: SECTOR_UNASSIGNED_2027, color: 'var(--cat-n3)', icon: Receipt },
];

const INCOME = [
  { name: 'Tax on mining, oil & gas companies', value: rev('R-MPT') },
  { name: 'Income tax paid by workers (PAYE)', value: rev('R-PIT') },
  { name: 'Tax on company profits', value: rev('R-CIT') },
  { name: 'GST added to prices in shops', value: rev('R-GST') },
  { name: 'Duties on alcohol, tobacco, fuel & imports', value: rev('R-EXC', 'R-IEX', 'R-IMP', 'R-EXP') },
  { name: 'Aid from other countries', value: rev('R-GR') },
  { name: 'Profits from state companies & resources', value: rev('R-DIV') },
  { name: 'Fees and other income', value: rev('R-NTRA', 'R-ONT') },
  { name: 'Other taxes', value: rev('R-DWT', 'R-OTX') },
];

/* ---------------------------------------------------------------- essentials */

type Essential = { id: string; icon: any; color: string; title: string; amount: number; change?: number; pays: string[]; fact?: string; note?: string };
const ESSENTIALS: Essential[] = [
  { id: 'edu', icon: GraduationCap, color: 'var(--cat-1)', title: 'Schools & education', amount: sec('S-EDU').total, change: 100.6,
    pays: ['Teachers’ pay and school running costs', 'Help with school fees (tuition fee support continues)', `Scholarships for university and college (TESAS): ${kinaM(pri('TESAS'))}`],
    fact: `${WORKFORCE_2027.teachers.toLocaleString('en-PG')} teachers: one for every ${Math.round(POPULATION_2024 / WORKFORCE_2027.teachers)} people`,
    note: 'In the same year, the Provinces sector falls by K3.8bn.' },
  { id: 'hlt', icon: HeartPulse, color: 'var(--cat-2)', title: 'Health & hospitals', amount: sec('S-HLT').total, change: 2.0,
    pays: ['Hospitals and health centres', 'Provincial Health Authorities that run local health services', 'Medicines and medical supplies'],
    fact: `${WORKFORCE_2027.healthWorkers.toLocaleString('en-PG')} health workers: one for every ${Math.round(POPULATION_2024 / WORKFORCE_2027.healthWorkers)} people` },
  { id: 'law', icon: Shield, color: 'var(--cat-4)', title: 'Police, courts & safety', amount: sec('S-LAW').total,
    pays: [`Special Police Assistance Program: ${kinaM(pri('Special Police'))}`, `Keeping the 2027 election safe: ${kinaM(449)}`, `Defence and national security: ${kinaM(pri('Defence'))}`],
    fact: `${WORKFORCE_2027.police.toLocaleString('en-PG')} police: one for every ${Math.round(POPULATION_2024 / WORKFORCE_2027.police).toLocaleString('en-PG')} people` },
  { id: 'trn', icon: Truck, color: 'var(--cat-3)', title: 'Roads, airports & ships', amount: sec('S-TRN').total, change: 20.7,
    pays: [`Connect PNG roads that join up the country: ${kinaM(pri('Connect PNG'))}`, `New planes for Air Niugini: ${kinaM(pri('Air Niugini'))}`, 'Airports, wharves and road repairs'] },
  { id: 'utl', icon: Droplets, color: 'var(--cat-5)', title: 'Water & power', amount: sec('S-UTL').total,
    pays: ['Electricity, clean water and sanitation', 'No GST on solar systems and water-drilling equipment bought by districts (2027–2030)'] },
  { id: 'eco', icon: Sprout, color: 'var(--cat-6)', title: 'Farming, business & jobs', amount: sec('S-ECO').total, change: -12.9,
    pays: [`Farming investments: ${kinaM(pri('Agriculture'))}`, `Growing rice in PNG: ${kinaM(pri('National Rice'))}`, `Support for small businesses: ${kinaM(pri('MSME'))}`] },
  { id: 'col', icon: HandCoins, color: 'var(--c-gold)', title: 'Help with living costs', amount: pri('Household assistance'),
    pays: [`Fuel price held at K5.90 for six months: ${kinaM(pri('Fuel price'))}`, `No GST on 13 everyday household items until June: ${kinaM(pri('GST zero-rating'))}`, `Lower income tax for people earning K20,001–K33,000: ${kinaM(pri('Personal income tax'))}`],
    note: 'Big number: the household assistance package. The items below it are extra relief.' },
  { id: 'loc', icon: Home, color: 'var(--cat-7)', title: 'Your district & ward', amount: pri('District Services'),
    pays: [`Provincial projects (PSIP): ${kinaM(pri('Provincial Services'))}`, `K30,000 for each of PNG’s 6,912 wards: ${kinaM(pri('Ward Services'))}`],
    note: 'Big number: the District Services Improvement Program (DSIP), spent on local projects in each district.' },
];

const WORDS: [string, string][] = [
  ['Budget', 'The government’s plan for the money it expects to collect and spend in one year.'],
  ['Revenue', 'Money the government receives, mostly from taxes.'],
  ['Tax', 'Money people and companies must pay to the government from what they earn or buy.'],
  ['GST', 'Goods and Services Tax: 10% added to the price of most things you buy.'],
  ['Surplus', 'When the government collects more than it spends. 2027 plans a small one.'],
  ['Deficit', 'When the government spends more than it collects and borrows the difference.'],
  ['Debt', 'Money the government has borrowed in the past and must pay back.'],
  ['Interest', 'The extra cost of borrowing, paid every year on top of the debt.'],
  ['Capital project', 'Building something that lasts, like a road, bridge, school or hospital.'],
  ['DSIP', 'District Services Improvement Program: money for projects in each district.'],
  ['Grant', 'Money given for a purpose: to provinces from the government, or to PNG from other countries.'],
  ['Billion', 'One thousand million. K1 billion is written K1bn or K1,000m.'],
  ['GDP', 'Gross domestic product: the value of everything made and sold in PNG in a year. It measures the size of the economy.'],
  ['NSO', 'The National Statistical Office. It counts PNG’s people (the census) and measures the economy (GDP).'],
];

/* ---------------------------------------------------------------- component */

const Brief: React.FC<{ go: (r: any) => void }> = ({ go }) => {
  const { year } = useYear();
  const mounted = useMounted();
  const [hot, setHot] = useState<string | null>(null);
  const y27 = FISCAL_PATH.find((f) => f.key === '2027B')!;
  const perHead = perPerson(y27.expenditure);
  const shown = useTween(perHead);

  const coins = useMemo(() => {
    const n = toHundred(SPEND.map((c) => c.value));
    return SPEND.flatMap((c, i) => Array.from({ length: n[i] }, () => c)).map((c, i) => ({ ...c, n: i }));
  }, []);
  const coinCount = useMemo(() => Object.fromEntries(SPEND.map((c, i) => [c.id, toHundred(SPEND.map((x) => x.value))[i]])), []);
  const income = useMemo(() => {
    const n = toHundred(INCOME.map((x) => x.value));
    return INCOME.map((x, i) => ({ ...x, per100: n[i] })).sort((a, b) => b.per100 - a.per100);
  }, []);
  const debtPer = perPerson(y27.debt);

  return (
    <div className="view wrap brief">
      {year !== 2027 && (
        <p className="note" style={{ marginBottom: 'var(--sp-5)' }}><Info size={16} aria-hidden /><span>This page explains the 2027 Budget. Other pages show 2026 while it is selected.</span></p>
      )}

      {/* ---------- Hero: the per-person number and the coin picture ---------- */}
      <section className="hero">
        <div>
          <p className="eyebrow reveal">The 2027 Budget in brief · for everyone</p>
          <h1 className="title-hero reveal" style={{ '--i': 1, maxWidth: '13ch' } as React.CSSProperties}>
            <span className="brief-big num" aria-hidden>{kinaWhole(shown)}</span>
            <span className="sr-only">{kinaWhole(perHead)}</span> for every person in PNG
          </h1>
          <p className="lede reveal" style={{ '--i': 2 } as React.CSSProperties}>
            In 2027 the government plans to spend <b>K33.1 billion</b>. Shared out across all {POPULATION_2024.toLocaleString('en-PG')} people
            counted in the 2024 Census, that is about <b>{kinaWhole(perHead)} each</b>, or about <b>K{(perHead / 365).toFixed(0)} a day</b>.
            It pays for schools, health, police, roads and more.
          </p>
          <div className="moneyline reveal" style={{ '--i': 3 } as React.CSSProperties}>
            <div><span>Money coming in</span><b>{kinaM(y27.revenue)}</b></div>
            <div><span>Money going out</span><b>{kinaM(y27.expenditure)}</b></div>
            <div className="is-gold"><span>Left over</span><b>{kinaM(y27.balance)}</b></div>
          </div>
        </div>

        <figure className="coins-fig reveal" style={{ '--i': 2 } as React.CSSProperties}>
          <figcaption className="h3">Out of every K100 the government spends</figcaption>
          <div className={`coins ${hot ? 'has-hot' : ''}`} role="img"
            aria-label={SPEND.map((c) => `${c.name}: K${coinCount[c.id]}`).join('; ')}>
            {coins.map((c) => (
              <span key={c.n} className={`coin ${hot === c.id ? 'is-hot' : ''}`} title={`${c.name}: K${coinCount[c.id]} of every K100`}
                style={{ background: c.color, '--d': `${c.n * 14}ms`, transform: mounted ? 'scale(1)' : 'scale(0)' } as React.CSSProperties}
                onMouseEnter={() => setHot(c.id)} onMouseLeave={() => setHot(null)} />
            ))}
          </div>
          <ul className="coin-key">
            {SPEND.map((c) => (
              <li key={c.id}>
                <button onMouseEnter={() => setHot(c.id)} onMouseLeave={() => setHot(null)} onFocus={() => setHot(c.id)} onBlur={() => setHot(null)}
                  onClick={() => document.getElementById(`ess-${c.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
                  aria-label={`${c.name}: ${coinCount[c.id]} kina of every 100, ${kinaM(c.value)} in total`}>
                  <i style={{ background: c.color }} />
                  <c.icon size={16} aria-hidden />
                  <span className="k-name">{c.name}</span>
                  <span className="k-val num">K{coinCount[c.id]}</span>
                </button>
              </li>
            ))}
          </ul>
          <p className="xsmall muted">Each coin is K1. Coloured coins are everyday services. Grey coins are running the government, programs that cover many areas, and interest on debt.</p>
        </figure>
      </section>

      {/* ---------- Essentials ---------- */}
      <section className="section">
        <div className="section-head"><div>
          <h2 className="h2">How much for the things everyone needs</h2>
          <p>Each card shows the total for 2027, what it works out to for each person, and some of what it pays for.</p>
        </div></div>
        <div className="grid-3">
          {ESSENTIALS.map((e, i) => (
            <article key={e.id} id={`ess-${e.id}`} className="card ess reveal" style={{ '--i': i, '--accent': e.color } as React.CSSProperties}>
              <div className="ess-head">
                <span className="ess-icon" aria-hidden><e.icon size={22} /></span>
                <h3>{e.title}</h3>
              </div>
              <p className="ess-amount num">{kinaM(e.amount)}</p>
              <p className="ess-per">
                <b>{kinaWhole(perPerson(e.amount))}</b> per person this year
                {e.change !== undefined && <span className={`delta ${e.change >= 0 ? 'up' : 'down'}`}> · {e.change > 0 ? 'up' : 'down'} {Math.abs(e.change)}% on 2026</span>}
              </p>
              <ul className="ess-list">{e.pays.map((p) => <li key={p}>{p}</li>)}</ul>
              {e.fact && <p className="ess-fact">{e.fact}</p>}
              {e.note && <p className="xsmall muted">{e.note}</p>}
            </article>
          ))}
        </div>
      </section>

      {/* ---------- Money in ---------- */}
      <section className="section">
        <div className="section-head"><div>
          <h2 className="h2">Where every K100 comes from</h2>
          <p>Most of the money comes from taxes. The biggest single source is tax paid by mining, oil and gas companies.</p>
        </div></div>
        <div className="per100">
          {income.map((x, i) => (
            <div key={x.name} className="per100-row reveal" style={{ '--i': i } as React.CSSProperties}>
              <b className="num">K{x.per100}</b>
              <span className="per100-name">{x.name}</span>
              <span className="per100-coins" aria-hidden>
                {Array.from({ length: x.per100 }, (_, j) => <i key={j} style={{ '--d': `${i * 60 + j * 18}ms`, transform: mounted ? 'scale(1)' : 'scale(0)' } as React.CSSProperties} />)}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- Living within its means ---------- */}
      <section className="section grid-2">
        <div className="well">
          <h2 className="h2">Is the government living within its means?</h2>
          <p style={{ marginTop: 'var(--sp-3)' }}>
            Think of a family budget. In 2027 the government expects <b>{kinaM(y27.revenue)}</b> to come in and plans to spend <b>{kinaM(y27.expenditure)}</b>,
            leaving <b>{kinaM(y27.balance)}</b> over. It is the first time since 2010 that PNG has planned to spend less than it collects.
          </p>
          <p style={{ marginTop: 'var(--sp-3)' }}>
            But like a family with a loan, the country still owes money from past years: <b>{kinaM(y27.debt)}</b>, about <b>{kinaWhole(debtPer)} for every person</b>.
            Just the interest on that debt costs <b>{kinaM(y27.interest)}</b> this year. That is more than the whole health budget.
          </p>
        </div>
        <div className="well">
          <h2 className="h2">Big numbers made simple</h2>
          <ul className="simple-list">
            <li><b>K1 billion</b> is one thousand million kina. If you counted one kina every second, day and night, it would take about <b>32 years</b>.</li>
            <li>The whole 2027 budget, <b>K33.1 billion</b>, is about <b>{kinaWhole(perHead)}</b> for each person, or <b>K{(perHead / 365).toFixed(0)}</b> a day.</li>
            <li>Everything made and sold in PNG in {NSO_GDP_LATEST.year} (the economy, or GDP) was worth <b>K{NSO_GDP_LATEST.nominal} billion</b>: about <b>{kinaWhole(gdpPerPerson(NSO_GDP_LATEST.nominal))}</b> per person. The 2027 budget is about <b>{Math.round(y27.expenditure / 10 / NSO_GDP_LATEST.nominal)}%</b> of that.</li>
            <li>Health is <b>{kinaWhole(perPerson(sec('S-HLT').total))}</b> per person for the year: about <b>K{(perPerson(sec('S-HLT').total) / 52).toFixed(0)}</b> a week.</li>
            <li>Education is <b>{kinaWhole(perPerson(sec('S-EDU').total))}</b> per person for the year: about <b>K{(perPerson(sec('S-EDU').total) / 52).toFixed(0)}</b> a week.</li>
          </ul>
        </div>
      </section>

      {/* ---------- Words ---------- */}
      <section className="section">
        <div className="section-head"><div>
          <h2 className="h2"><BookOpen size={26} aria-hidden style={{ verticalAlign: -3, marginRight: 8 }} />Budget words in plain language</h2>
        </div></div>
        <dl className="words">
          {WORDS.map(([w, d]) => <div key={w}><dt>{w}</dt><dd>{d}</dd></div>)}
        </dl>
      </section>

      <section className="section">
        <h2 className="h3">Want more detail?</h2>
        <div className="chips" style={{ marginTop: 'var(--sp-3)' }}>
          {[['overview', 'The whole picture'], ['spending', 'Every spending line'], ['revenue', 'Every source of money'], ['provinces', 'Your province'], ['changes', 'Tax changes'], ['explorer', 'All the numbers']].map(([r, l]) => (
            <button key={r} className="chip" onClick={() => go(r)}>{l} <ArrowRight size={14} aria-hidden style={{ verticalAlign: -2 }} /></button>
          ))}
        </div>
        <p className="xsmall muted" style={{ marginTop: 'var(--sp-4)' }}>
          Per-person amounts divide the budget by the 2024 Census count of {POPULATION_2024.toLocaleString('en-PG')} people. PNG’s population has grown since, so the real amount per person is a little lower.
          Budget figures: Treasury 2027 Budget, Volume 1. Economy (GDP) and population: National Statistical Office (NSO).
        </p>
      </section>
    </div>
  );
};

export default Brief;
