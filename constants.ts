
import { Company, PaymentMethod, TransactionType } from './types';

export const COMPANY_OPTIONS = [
  Company.MAESTROS,
  Company.PETIT_LAB,
  Company.PERSONAL
];

export const PAYMENT_METHODS = [
  PaymentMethod.CASH,
  PaymentMethod.CARD,
  PaymentMethod.BIZUM,
  PaymentMethod.COMPANY_ACCOUNT,
  PaymentMethod.PERSONAL_ACCOUNT
];

export const EXPENSE_CATEGORIES: Record<Company, string[]> = {
  [Company.MAESTROS]: [
    "Extraescolares",
    "Eventos",
    "Talleres",
    "Gastos fijos",
    "Gastos variables"
  ],
  [Company.PETIT_LAB]: [
    "Extraescolares",
    "Talleres",
    "Gastos fijos",
    "Gastos variables"
  ],
  [Company.PERSONAL]: [
    "Vida diaria",
    "Casa",
    "Ocio",
    "Transporte",
    "Otros"
  ]
};

export const INCOME_CATEGORIES: Record<Company, string[]> = {
  [Company.MAESTROS]: [
    "Extraescolares",
    "Eventos",
    "Talleres",
    "Subvenciones",
    "Otros ingresos"
  ],
  [Company.PETIT_LAB]: [
    "Extraescolares",
    "Talleres",
    "Cumpleaños",
    "Otros ingresos"
  ],
  [Company.PERSONAL]: [
    "Nómina",
    "Extras",
    "Devoluciones",
    "Otros ingresos"
  ]
};

export const getCategoriesByType = (company: Company, type: TransactionType): string[] => {
  return type === TransactionType.INCOME
    ? INCOME_CATEGORIES[company]
    : EXPENSE_CATEGORIES[company];
};

// Merged for Parser lookup
export const ALL_CATEGORIES: Record<Company, string[]> = {
  [Company.MAESTROS]: [...EXPENSE_CATEGORIES[Company.MAESTROS], ...INCOME_CATEGORIES[Company.MAESTROS]],
  [Company.PETIT_LAB]: [...EXPENSE_CATEGORIES[Company.PETIT_LAB], ...INCOME_CATEGORIES[Company.PETIT_LAB]],
  [Company.PERSONAL]: [...EXPENSE_CATEGORIES[Company.PERSONAL], ...INCOME_CATEGORIES[Company.PERSONAL]],
};

// Icons (Simple SVG Strings)
export const ICONS = {
  PLUS: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>`,
  CHART: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>`,
  HOME: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>`,
  MIC: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><line x1="12" y1="19" x2="12" y2="23"></line><line x1="8" y1="23" x2="16" y2="23"></line></svg>`,
  TRASH: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>`,
  DOWNLOAD: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>`,
  FILTER: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon></svg>`,
  BRAIN: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 1.98-3A2.5 2.5 0 0 1 9.5 2Z"/><path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-1.98-3A2.5 2.5 0 0 0 14.5 2Z"/></svg>`
};
