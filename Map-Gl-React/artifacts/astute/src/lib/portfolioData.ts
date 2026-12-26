export interface Property {
  id: string;
  tag: string;
  name: string;
  address: string;
  location: string;
  type: string;
  units: number;
  sqft: number;
  yearBuilt: number;
  coords: [number, number];
  askingPrice: number;
  pricePerUnit: number;
  image: string;
  irr: string;
  cap: string;
  score: number;
  financials: {
    currentRent: number;
    marketRent: number;
    monthlyExpenses: number;
    currentNOI: number;
    stabilizedNOI: number;
    capRateIn: number;
    capRateOut: number;
    renovationBudget: number;
    totalBasis: number;
    projectedSalePrice: number;
    holdPeriod: string;
    projectedIRR: string;
    equityMultiple: string;
  };
  thesis: string;
  valuePlan: string[];
  exitStrategy: string;
  riskFactors: string[];
}

export const PROPERTIES: Property[] = [];

export const fmtCurrency = (n: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);

export const portfolioValue = PROPERTIES.reduce((s, p) => s + p.askingPrice, 0);
export const totalUnits = PROPERTIES.reduce((s, p) => s + p.units, 0);
