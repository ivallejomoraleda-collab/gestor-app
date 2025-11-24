
import { Expense, TransactionType, Company } from '../types';

export interface TrendData {
  month: string;
  income: number;
  expense: number;
  savings: number;
}

export interface AdvisorInsight {
  type: 'positive' | 'negative' | 'neutral' | 'warning';
  message: string;
}

/**
 * Generates trend data for the last 6 months
 */
export const getHistoricalTrends = (expenses: Expense[]): TrendData[] => {
  const trends: TrendData[] = [];
  const today = new Date();
  
  for (let i = 5; i >= 0; i--) {
    const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
    const monthIdx = d.getMonth();
    const year = d.getFullYear();
    
    const monthlyOps = expenses.filter(e => {
      const ed = new Date(e.date);
      return ed.getMonth() === monthIdx && ed.getFullYear() === year;
    });

    let income = 0;
    let expense = 0;

    monthlyOps.forEach(e => {
      if (e.type === TransactionType.INCOME) income += e.amount;
      else expense += e.amount;
    });

    trends.push({
      month: d.toLocaleString('es-ES', { month: 'short' }),
      income,
      expense,
      savings: income - expense
    });
  }
  return trends;
};

/**
 * Generates automated "Smart Advisor" insights based on current month vs previous month
 */
export const generateSmartInsights = (expenses: Expense[], month: number, year: number): AdvisorInsight[] => {
  const insights: AdvisorInsight[] = [];

  // Helpers
  const getStats = (m: number, y: number) => {
    const subset = expenses.filter(e => {
      const d = new Date(e.date);
      return d.getMonth() === m && d.getFullYear() === y;
    });
    let inc = 0, exp = 0;
    const byCompany: Record<string, {inc: number, exp: number}> = {};
    
    subset.forEach(e => {
      if (!byCompany[e.company]) byCompany[e.company] = { inc: 0, exp: 0 };
      
      if (e.type === TransactionType.INCOME) {
        inc += e.amount;
        byCompany[e.company].inc += e.amount;
      } else {
        exp += e.amount;
        byCompany[e.company].exp += e.amount;
      }
    });
    return { inc, exp, byCompany };
  };

  const current = getStats(month, year);
  
  // Prev month
  let pm = month - 1;
  let py = year;
  if (pm < 0) { pm = 11; py = year - 1; }
  const prev = getStats(pm, py);

  // 1. Global Savings Rate
  const savingsRate = current.inc > 0 ? ((current.inc - current.exp) / current.inc) * 100 : 0;
  if (savingsRate > 20) {
    insights.push({ type: 'positive', message: `¡Excelente! Ahorraste un ${savingsRate.toFixed(0)}% de tus ingresos este mes.` });
  } else if (savingsRate < 0) {
    insights.push({ type: 'warning', message: `Cuidado: Has gastado más de lo que ingresaste (${(current.exp - current.inc).toFixed(0)}€ de déficit).` });
  } else {
    insights.push({ type: 'neutral', message: `Tu tasa de ahorro es del ${savingsRate.toFixed(0)}%. Intenta llegar al 10-15%.` });
  }

  // 2. Company Analysis (Maestros / Petit)
  Object.values(Company).forEach(comp => {
    const cData = current.byCompany[comp];
    if (!cData) return;

    const margin = cData.inc - cData.exp;
    const cRate = cData.inc > 0 ? (margin / cData.inc) * 100 : 0;

    if (comp !== Company.PERSONAL) {
      if (cRate > 30) {
        insights.push({ type: 'positive', message: `${comp}: Margen muy saludable del ${cRate.toFixed(0)}%. ¡Buen trabajo!` });
      } else if (margin < 0) {
        insights.push({ type: 'negative', message: `${comp}: Estás en pérdidas este mes (${margin.toFixed(0)}€). Revisa gastos fijos.` });
      }
    } else {
      // Personal specific
      const ratio = current.inc > 0 ? (cData.exp / current.inc) * 100 : 0;
      if (ratio > 50) {
        insights.push({ type: 'warning', message: `Tus gastos personales suponen el ${ratio.toFixed(0)}% de todos tus ingresos. Intenta reducirlo.` });
      }
    }
  });

  // 3. Trend Comparison
  if (prev.exp > 0) {
    const diffExp = ((current.exp - prev.exp) / prev.exp) * 100;
    if (diffExp > 15) {
      insights.push({ type: 'warning', message: `Tus gastos han subido un ${diffExp.toFixed(0)}% respecto al mes pasado.` });
    } else if (diffExp < -10) {
      insights.push({ type: 'positive', message: `Has reducido tus gastos un ${Math.abs(diffExp).toFixed(0)}% vs mes anterior.` });
    }
  }

  return insights;
};
