
import { Expense, TransactionType, FinancialGoal } from '../types';

const STORAGE_KEY = 'gastos_app_data';
const GOALS_KEY = 'gastos_app_goals';

export const saveExpense = (expense: Expense): void => {
  const current = getExpenses();
  const updated = [expense, ...current];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
};

export const getExpenses = (): Expense[] => {
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) return [];
  
  const parsed = JSON.parse(data);
  // Migration: Ensure all records have a 'type'. Default to EXPENSE if missing.
  return parsed.map((item: any) => ({
    ...item,
    type: item.type || TransactionType.EXPENSE
  }));
};

export const deleteExpense = (id: string): void => {
  const current = getExpenses();
  const updated = current.filter(e => e.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
};

// --- GOALS ---

export const getGoals = (): FinancialGoal[] => {
  const data = localStorage.getItem(GOALS_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveGoal = (goal: FinancialGoal): void => {
  const current = getGoals();
  const updated = [...current, goal];
  localStorage.setItem(GOALS_KEY, JSON.stringify(updated));
};

export const deleteGoal = (id: string): void => {
  const current = getGoals();
  const updated = current.filter(g => g.id !== id);
  localStorage.setItem(GOALS_KEY, JSON.stringify(updated));
};

// --- EXPORT ---

export const exportToCSV = (): void => {
  const expenses = getExpenses();
  if (expenses.length === 0) {
    alert("No hay datos para exportar.");
    return;
  }

  const headers = ["ID", "Tipo", "Fecha", "Empresa", "Categoría", "Subcategoría", "Importe", "Método Pago", "Descripción", "Notas"];
  const rows = expenses.map(e => [
    e.id,
    e.type === TransactionType.INCOME ? "INGRESO" : "GASTO",
    e.date,
    e.company,
    e.category,
    e.subcategory,
    e.amount,
    e.paymentMethod,
    e.description || "",
    e.notes || ""
  ]);

  let csvContent = "data:text/csv;charset=utf-8,";
  csvContent += headers.join(",") + "\r\n";
  rows.forEach(row => {
    const rowStr = row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(",");
    csvContent += rowStr + "\r\n";
  });

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", `gastos_ingresos_export_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
