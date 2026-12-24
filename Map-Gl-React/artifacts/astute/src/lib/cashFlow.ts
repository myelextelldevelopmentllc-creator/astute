export function annualIRR(flows: number[]) {
  // A unique conventional root requires one change from outflows to inflows.
  const first = flows.findIndex(v => v > 0);
  if (!(flows[0] < 0) || first < 1 || flows.slice(first).some(v => v < 0)
      || !flows.every(Number.isFinite)) return null;
  const npv = (r: number) => flows.reduceRight((sum, v) => v + sum / (1 + r), 0);
  let lo = -0.999999, hi = 1;
  while (npv(hi) > 0 && hi < 1e6) hi *= 2;
  if (npv(lo) < 0 || npv(hi) > 0) return null;
  for (let i = 0; i < 90; i++) {
    const mid = (lo + hi) / 2;
    if (npv(mid) > 0) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

type Inputs = {
  rentGrowth: number; exitCap: number; debtRate: number; holdPeriod: number;
  purchasePrice: number; renovationBudget: number; vacancy: number;
  rent: number; expenses: number; ltv: number;
};

export function project(a: Inputs) {
  if (!Object.values(a).every(Number.isFinite) || !Number.isInteger(a.holdPeriod)
      || a.holdPeriod < 1 || a.holdPeriod > 50 || a.exitCap <= 0 || a.purchasePrice <= 0
      || a.ltv < 0 || a.ltv >= 100 || a.vacancy < 0 || a.vacancy > 100
      || Math.min(a.expenses, a.rent, a.debtRate, a.renovationBudget) < 0 || a.rentGrowth <= -100)
    throw new RangeError('Invalid underwriting inputs');
  const debt = a.purchasePrice * a.ltv / 100;
  const interest = debt * a.debtRate / 100;
  const equity = a.purchasePrice - debt + a.renovationBudget;
  const noi = (year: number) => a.rent * (1 - a.vacancy / 100)
    * (1 + a.rentGrowth / 100) ** (year - 1) - a.expenses * 1.02 ** (year - 1);
  const forwardNOI = noi(a.holdPeriod + 1);
  const exitValue = Math.max(0, forwardNOI) / (a.exitCap / 100);
  const flows = [-equity];
  for (let y = 1; y <= a.holdPeriod; y++) {
    flows.push(noi(y) - interest + (y === a.holdPeriod ? exitValue * 0.98 - debt : 0));
  }
  const paid = -flows.reduce((sum, v) => sum + Math.min(0, v), 0);
  const multiple = flows.reduce((sum, v) => sum + Math.max(0, v), 0) / paid;
  return { flows, irr: annualIRR(flows), multiple, exitValue, equity, interest,
    firstNOI: noi(1), forwardNOI };
}
