
export enum Company {
  MAESTROS = "Maestros de a Pie",
  PETIT_LAB = "Petit Lab",
  PERSONAL = "Personal"
}

export enum TransactionType {
  EXPENSE = "EXPENSE",
  INCOME = "INCOME"
}

export enum PaymentMethod {
  CASH = "Efectivo",
  CARD = "Tarjeta",
  BIZUM = "Bizum",
  COMPANY_ACCOUNT = "Cuenta empresa",
  PERSONAL_ACCOUNT = "Cuenta personal"
}

export interface Expense {
  id: string;
  type: TransactionType; 
  date: string; // ISO Date string YYYY-MM-DD
  company: Company;
  category: string;
  subcategory: string;
  amount: number;
  paymentMethod: PaymentMethod;
  description?: string;
  notes?: string;
}

// Partial expense for AI parsing
export interface ParsedExpense {
  type?: TransactionType;
  company?: Company;
  category?: string;
  subcategory?: string;
  amount?: number;
}

export enum GoalType {
  MAX_EXPENSE = "Límite de Gasto",
  MIN_INCOME = "Objetivo de Ingreso",
  SAVINGS_TARGET = "Objetivo de Ahorro"
}

export interface FinancialGoal {
  id: string;
  type: GoalType;
  targetAmount: number;
  category?: string; // If null, applies globally or per company
  company?: Company; // If null, applies globally
  period: 'MONTHLY'; 
}
