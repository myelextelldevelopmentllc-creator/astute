import { useState } from 'react';
import { project } from '../lib/cashFlow';
import { Target, TrendingUp, Shield, Clock, MapPin, Building2 } from 'lucide-react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { PROPERTIES, totalUnits, portfolioValue, fmtCurrency } from '../lib/portfolioData';

const pillars = [
  {
    icon: Target,
    color: '#A8BCB7',
    title: 'Basis Discipline',
    body: 'We target acquisitions at significant discounts to replacement cost, ensuring embedded safety margins regardless of market volatility.',
  },
  {
    icon: TrendingUp,
    color: '#63CFA6',
    title: 'Value-Add Execution',
    body: 'Renovations are underwritten conservatively with phased timelines and vendor-level cost controls to protect returns.',
  },
  {
    icon: Shield,
    color: '#C2B0A1',
    title: 'Risk-Adjusted Returns',
    body: 'Every deal is stress-tested against cap rate expansion, rent growth shortfalls, and higher vacancy assumptions before underwriting.',
  },
  {
    icon: Clock,
    color: '#D66A77',
    title: 'Hold Period Alignment',
    body: 'We match hold periods to the business plan — 5-year sprints for light repositioning, 7-10 years for larger market value plays.',
  },
  {
    icon: MapPin,
    color: '#A8BCB7',
    title: 'Geographic Focus',
    body: 'Study Northeast US submarkets, including Westchester, Hudson County and Boston metro.',
  },
  {
    icon: Building2,
    color: '#A8BCB7',
    title: 'Portfolio Construction',
    body: 'Balanced exposure across price points and geographies, with a bias toward smaller assets under $3M that face less institutional competition.',
  },
];

const markets = [
  { name: 'Westchester, NY', properties: PROPERTIES.filter(p => p.tag === 'Westchester').length, alloc: 35, color: '#A8BCB7' },
  { name: 'Hudson County, NJ', properties: PROPERTIES.filter(p => p.tag === 'Hudson County').length, alloc: 15, color: '#C2B0A1' },
  { name: 'Boston Metro, MA', properties: PROPERTIES.filter(p => p.tag === 'Boston Metro').length, alloc: 50, color: '#63CFA6' },
];

export default function Strategy() {
  const [rentGrowth, setRentGrowth] = useState(4.2);
  const [exitCap, setExitCap] = useState(6.2);
  const [debtRate, setDebtRate] = useState(6.8);
  const [holdPeriod, setHoldPeriod] = useState(5);
  const [renovationBudget, setRenovationBudget] = useState(220000);
  const [purchasePrice, setPurchasePrice] = useState(Math.round(portfolioValue / PROPERTIES.length));
  const [vacancy, setVacancy] = useState(4.5);

  const [rent, setRent] = useState(180000);
  const [expenses, setExpenses] = useState(50000);
  const [ltv, setLtv] = useState(65);
  const [preset, setPreset] = useState('Base Case');
  const underwriting = project({ rentGrowth, exitCap, debtRate, holdPeriod,
    renovationBudget, purchasePrice, vacancy, rent, expenses, ltv });

  const applyScenario = (scenario: 'Defensive' | 'Base Case' | 'Upside' | 'Recession') => {
    const settings = {
      Defensive: { rentGrowth: 2.4, exitCap: 7.2, debtRate: 7.8, holdPeriod: 7, renovationBudget: 140000, vacancy: 6.5, purchasePrice: 1600000 },
      'Base Case': { rentGrowth: 4.2, exitCap: 6.2, debtRate: 6.8, holdPeriod: 5, renovationBudget: 220000, vacancy: 4.5, purchasePrice: Math.round(portfolioValue / PROPERTIES.length) },
      Upside: { rentGrowth: 5.8, exitCap: 5.7, debtRate: 6.1, holdPeriod: 6, renovationBudget: 340000, vacancy: 3.2, purchasePrice: 1450000 },
      Recession: { rentGrowth: 0.8, exitCap: 7.8, debtRate: 8.4, holdPeriod: 8, renovationBudget: 90000, vacancy: 8.5, purchasePrice: 1325000 },
    }[scenario];
    setPreset(scenario);
    setRent(180000);
    setExpenses(50000);
    setLtv(65);
    setRentGrowth(settings.rentGrowth);
    setExitCap(settings.exitCap);
    setDebtRate(settings.debtRate);
    setHoldPeriod(settings.holdPeriod);
    setRenovationBudget(settings.renovationBudget);
    setVacancy(settings.vacancy);
    setPurchasePrice(settings.purchasePrice);
  };

  const sliderStyle = {
    width: '100%',
    accentColor: '#A8BCB7',
  };

  return (
    <div style={{ padding: '48px 24px 80px' }}>
      <div className="section">
        {/* Header */}
        <div style={{ marginBottom: 56 }}>
          <span style={{
            display: 'inline-block', background: 'rgba(168,188,183,0.12)', border: '1px solid rgba(168,188,183,0.25)',
            borderRadius: 999, padding: '5px 16px', marginBottom: 20,
            fontSize: 11, color: '#A8BCB7', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase',
          }}>
            Investment Strategy
          </span>
          <h1 style={{ margin: '0 0 16px', fontSize: 42, fontWeight: 500, letterSpacing: '-0.03em', color: '#F4F0E8', lineHeight: 1.1 }}>
            Northeast Multifamily<br />Value-Add Playbook
          </h1>
          <p style={{ margin: 0, maxWidth: 580, color: 'rgba(244,240,232,0.52)', fontSize: 16, lineHeight: 1.7 }}>
            Explore modeled assumptions and scenario sensitivity in Northeast multifamily real estate. Existing property figures are unverified examples.
          </p>
        </div>

        {/* Underwriting Simulator */}
        <div className="glass" style={{ borderRadius: 26, padding: '28px 30px', marginBottom: 56, position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at 82% 10%, rgba(168,188,183,0.16), transparent 38%), radial-gradient(circle at 12% 86%, rgba(94,224,161,0.1), transparent 36%)', pointerEvents: 'none' }} />
          <div style={{ position: 'relative', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))', gap: 28, alignItems: 'stretch' }}>
            <div>
              <span style={{ color: '#A8BCB7', fontSize: 10, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase' }}>
                Interactive Underwriting
              </span>
              <h2 style={{ margin: '8px 0 8px', fontSize: 24, fontWeight: 700, color: '#F4F0E8', letterSpacing: '-0.025em' }}>
                Acquisition cash flows
              </h2>
              <p style={{ margin: '0 0 22px', color: 'rgba(244,240,232,0.48)', fontSize: 13, lineHeight: 1.7, maxWidth: 620 }}>
                Single illustrative property, annual pre-tax flows. Renovations are funded upfront. Interest-only loan repaid at sale. Expenses grow 2% annually. Sale uses next year’s NOI with a zero floor and 2% selling costs. Excludes acquisition fees and additional capital reserves.
              </p>

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 18 }}>
                {(['Defensive', 'Base Case', 'Upside', 'Recession'] as const).map((scenario) => (
                  <button
                    key={scenario}
                    onClick={() => applyScenario(scenario)}
                    style={{
                      border: '1px solid rgba(255,255,255,0.11)',
                      borderRadius: 999,
                      padding: '8px 13px',
                      background: scenario === preset
                        ? 'rgba(168,188,183,0.16)'
                        : 'rgba(255,255,255,0.045)',
                      color: scenario === preset
                        ? '#D2E0DB'
                        : 'rgba(244,240,232,0.52)',
                      fontSize: 12,
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    {scenario}
                  </button>
                ))}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 230px), 1fr))', gap: 18 }}>
                {[
                  { label: 'Annual Gross Rent', value: rent, suffix: '', min: 0, max: 500000, step: 1000, set: setRent, color: '#F4F0E8', currency: true },
                  { label: 'Annual Operating Expenses', value: expenses, suffix: '', min: 0, max: 300000, step: 1000, set: setExpenses, color: '#F4F0E8', currency: true },
                  { label: 'Loan to Value', value: ltv, suffix: '%', min: 0, max: 90, step: 1, set: setLtv, color: '#A8BCB7' },
                  { label: 'Rent Growth', value: rentGrowth, suffix: '%', min: 0, max: 8, step: 0.1, set: setRentGrowth, color: '#63CFA6' },
                  { label: 'Exit Cap Rate', value: exitCap, suffix: '%', min: 4.5, max: 8.5, step: 0.1, set: setExitCap, color: '#C2B0A1' },
                  { label: 'Debt Rate', value: debtRate, suffix: '%', min: 4.5, max: 9.5, step: 0.1, set: setDebtRate, color: '#D66A77' },
                  { label: 'Vacancy', value: vacancy, suffix: '%', min: 2, max: 10, step: 0.1, set: setVacancy, color: '#C2B0A1' },
                  { label: 'Hold Period', value: holdPeriod, suffix: ' yrs', min: 3, max: 10, step: 1, set: setHoldPeriod, color: '#A8BCB7' },
                  { label: 'Renovation Budget', value: renovationBudget, suffix: '', min: 50000, max: 450000, step: 10000, set: setRenovationBudget, color: '#C2B0A1', currency: true },
                  { label: 'Purchase Price', value: purchasePrice, suffix: '', min: 900000, max: 3200000, step: 1, set: setPurchasePrice, color: '#A8BCB7', currency: true },
                ].map(({ label, value, suffix, min, max, step, set, color, currency }) => (
                  <label key={label} style={{
                    display: 'block',
                    borderRadius: 18,
                    padding: '15px 16px',
                    background: 'rgba(255,255,255,0.045)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    }}>
                      <span style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                        <span style={{ color: 'rgba(244,240,232,0.42)', fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}>{label}</span>
                      <span style={{ color, fontSize: 14, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
                        {currency ? fmtCurrency(value) : value.toFixed(step === 1 ? 0 : 1)}{suffix}
                      </span>
                    </span>
                    <input
                      type="range"
                      min={min}
                      max={max}
                      step={step}
                      value={value}
                      onChange={e => { setPreset('Custom'); set(Number(e.target.value)); }}
                      style={sliderStyle}
                    />
                  </label>
                ))}
              </div>
            </div>

            <div style={{
              borderRadius: 22,
              padding: 22,
              background: 'rgba(36,25,29,0.42)',
              border: '1px solid rgba(255,255,255,0.1)',
              boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.06)',
            }}>
              <p style={{ margin: '0 0 5px', color: 'rgba(244,240,232,0.36)', fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                Annual equity IRR
              </p>
              <p style={{ margin: '0 0 20px', color: '#63CFA6', fontSize: 42, lineHeight: 1, fontWeight: 700, letterSpacing: '-0.04em', fontVariantNumeric: 'tabular-nums' }}>
                {underwriting.irr === null ? 'No unique IRR' : (underwriting.irr * 100).toFixed(2) + '%'}
              </p>
              <ResponsiveContainer width="100%" height={160}>
                <BarChart data={underwriting.flows.map((cash, year) => ({ name: 'Y' + year, cash }))}>
                  <XAxis dataKey="name" tick={{ fill: '#C2B0A1', fontSize: 11 }} />
                  <YAxis hide />
                  <Tooltip formatter={(value) => fmtCurrency(Number(value))} contentStyle={{ background: '#39252D' }} />
                  <Bar dataKey="cash" name="Net equity cash flow" fill="#A8BCB7" />
                </BarChart>
              </ResponsiveContainer>
              <details>
                <summary>Annual cash flows including sale</summary>
                {underwriting.flows.map((cash, year) => (
                  <div key={year} style={{display:'flex',justifyContent:'space-between'}}>
                    <span>Year {year}</span><span>{fmtCurrency(cash)}</span>
                  </div>
                ))}
              </details>
              {[
                { label: 'Year 1 NOI', value: fmtCurrency(underwriting.firstNOI), color: '#F4F0E8' },
                { label: 'Annual interest', value: fmtCurrency(underwriting.interest), color: '#F4F0E8' },
                { label: 'Year 1 cash on cash', value: ((underwriting.firstNOI - underwriting.interest) / underwriting.equity * 100).toFixed(2) + '%', color: '#F4F0E8' },
                { label: 'Illustrative Multiple', value: `${underwriting.multiple.toFixed(2)}x`, color: '#F4F0E8' },
                { label: 'Forward NOI', value: fmtCurrency(underwriting.forwardNOI), color: '#63CFA6' },
                { label: 'Exit Value Estimate', value: fmtCurrency(underwriting.exitValue), color: '#C2B0A1' },
                { label: 'Initial equity', value: fmtCurrency(underwriting.equity), color: '#F4F0E8' },
              ].map(({ label, value, color }) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', gap: 14, padding: '13px 0', borderTop: '1px solid rgba(255,255,255,0.07)' }}>
                  <span style={{ color: 'rgba(244,240,232,0.4)', fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}>{label}</span>
                  <span style={{ color, fontSize: 14, fontWeight: 700 }}>{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Pillars */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20, marginBottom: 56 }}>
          {pillars.map(({ icon: Icon, color, title, body }) => (
            <div key={title} className="glass" style={{ borderRadius: 20, padding: '24px 26px' }}>
              <div style={{
                width: 44, height: 44, borderRadius: 14, marginBottom: 16,
                background: `${color}18`, border: `1px solid ${color}30`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Icon size={20} color={color} />
              </div>
              <h3 style={{ margin: '0 0 10px', fontSize: 16, fontWeight: 700, color: '#F4F0E8' }}>{title}</h3>
              <p style={{ margin: 0, color: 'rgba(244,240,232,0.54)', fontSize: 14, lineHeight: 1.7 }}>{body}</p>
            </div>
          ))}
        </div>

        {/* Market Allocation */}
        <div className="glass" style={{ borderRadius: 24, padding: '32px 36px', marginBottom: 32 }}>
          <h2 style={{ margin: '0 0 28px', fontSize: 22, fontWeight: 700, color: '#F4F0E8', letterSpacing: '-0.02em' }}>
            Market Allocation
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {markets.map(({ name, properties, alloc, color }) => (
              <div key={name}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: color }} />
                    <span style={{ color: '#F4F0E8', fontWeight: 600, fontSize: 14 }}>{name}</span>
                    <span style={{ color: 'rgba(244,240,232,0.38)', fontSize: 12 }}>· {properties} propert{properties === 1 ? 'y' : 'ies'}</span>
                  </div>
                  <span style={{ color, fontWeight: 700, fontSize: 14 }}>{alloc}%</span>
                </div>
                <div style={{ height: 6, borderRadius: 999, background: 'rgba(255,255,255,0.07)', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${alloc}%`, borderRadius: 999, background: color, transition: 'width 0.8s ease-out' }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Portfolio Summary */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16 }}>
          {[
            { label: 'Total Properties', value: String(PROPERTIES.length), color: '#A8BCB7' },
            { label: 'Total Units', value: String(totalUnits), color: '#63CFA6' },
            { label: 'Portfolio Value', value: fmtCurrency(portfolioValue), color: '#C2B0A1' },
            { label: 'Example Return Range', value: '15–30%', color: '#D66A77' },
          ].map(({ label, value, color }) => (
            <div key={label} className="glass" style={{ borderRadius: 18, padding: '22px 24px' }}>
              <p style={{ margin: '0 0 8px', color: 'rgba(244,240,232,0.4)', fontSize: 10, letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: 700 }}>{label}</p>
              <p style={{ margin: 0, color, fontWeight: 700, fontSize: 26, letterSpacing: '-0.02em', fontVariantNumeric: 'tabular-nums' }}>{value}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
