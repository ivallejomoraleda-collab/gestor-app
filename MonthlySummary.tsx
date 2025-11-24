import React, { useMemo, useState } from 'react';
import { Expense, TransactionType, PaymentMethod } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { Button } from './Button';
import { ICONS } from '../constants';

interface Props {
  expenses: Expense[];
  onBack: () => void;
  onExport: () => void;
  onDrillDown: (month: number, year: number, type: TransactionType, method: PaymentMethod) => void;
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'];

export const MonthlySummary: React.FC<Props> = ({ expenses, onBack, onExport, onDrillDown }) => {
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  // Helper to format currency
  const fmt = (n: number) => new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(n);

  const filteredData = useMemo(() => {
    return expenses.filter(e => {
      const d = new Date(e.date);
      return d.getMonth() === selectedMonth && d.getFullYear() === selectedYear;
    });
  }, [expenses, selectedMonth, selectedYear]);

  const stats = useMemo(() => {
    let income = 0;
    let expense = 0;
    filteredData.forEach(e => {
        if (e.type === TransactionType.INCOME) income += e.amount;
        else expense += e.amount;
    });
    return { income, expense, balance: income - expense };
  }, [filteredData]);

  const companyExpenseData = useMemo(() => {
    const map = new Map<string, number>();
    filteredData.filter(e => e.type === TransactionType.EXPENSE).forEach(e => {
      map.set(e.company, (map.get(e.company) || 0) + e.amount);
    });
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }));
  }, [filteredData]);

  // Breakdown by Payment Method
  const paymentMethodStats = useMemo(() => {
    const incomeMap = new Map<PaymentMethod, number>();
    const expenseMap = new Map<PaymentMethod, number>();

    filteredData.forEach(e => {
      if (e.type === TransactionType.INCOME) {
        incomeMap.set(e.paymentMethod, (incomeMap.get(e.paymentMethod) || 0) + e.amount);
      } else {
        expenseMap.set(e.paymentMethod, (expenseMap.get(e.paymentMethod) || 0) + e.amount);
      }
    });

    return {
      income: Array.from(incomeMap.entries()).map(([method, amount]) => ({ method, amount })),
      expense: Array.from(expenseMap.entries()).map(([method, amount]) => ({ method, amount }))
    };
  }, [filteredData]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="secondary" onClick={onBack} className="!px-3">
            ← Volver
        </Button>
        <h2 className="text-xl font-bold text-slate-800">Balance Mensual</h2>
        <Button variant="outline" onClick={onExport} className="!px-3" title="Exportar CSV">
            <span dangerouslySetInnerHTML={{ __html: ICONS.DOWNLOAD }} className="w-5 h-5" />
        </Button>
      </div>

      {/* Filters */}
      <div className="flex gap-2 bg-white p-3 rounded-xl shadow-sm border border-slate-100">
        <select 
            value={selectedMonth} 
            onChange={(e) => setSelectedMonth(Number(e.target.value))}
            className="flex-1 bg-transparent font-medium text-slate-700 outline-none"
        >
            {Array.from({length: 12}).map((_, i) => (
                <option key={i} value={i}>{new Date(2024, i, 1).toLocaleString('es-ES', { month: 'long' })}</option>
            ))}
        </select>
        <select 
            value={selectedYear} 
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="bg-transparent font-bold text-slate-900 outline-none"
        >
            <option value={2024}>2024</option>
            <option value={2025}>2025</option>
        </select>
      </div>

      {/* Big Balance Card */}
      <div className="grid grid-cols-2 gap-3">
          <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100 text-center">
             <p className="text-xs text-emerald-600 font-bold uppercase">Ingresos</p>
             <p className="text-xl font-bold text-emerald-700">{fmt(stats.income)}</p>
          </div>
          <div className="p-4 bg-red-50 rounded-2xl border border-red-100 text-center">
             <p className="text-xs text-red-600 font-bold uppercase">Gastos</p>
             <p className="text-xl font-bold text-red-700">{fmt(stats.expense)}</p>
          </div>
      </div>
      
      <div className="text-center py-6 bg-slate-900 rounded-2xl text-white shadow-lg">
        <p className="text-slate-400 text-sm font-medium uppercase tracking-wider mb-1">Balance Neto</p>
        <p className={`text-4xl font-bold ${stats.balance >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
            {stats.balance > 0 ? '+' : ''}{fmt(stats.balance)}
        </p>
      </div>

      {/* Payment Method Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Income Methods */}
        {paymentMethodStats.income.length > 0 && (
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-emerald-100">
            <h4 className="text-xs font-bold text-emerald-600 uppercase mb-3 border-b border-emerald-50 pb-2">
              Ingresos por vía
            </h4>
            <div className="space-y-2">
              {paymentMethodStats.income.map((item) => (
                <button 
                  key={item.method}
                  onClick={() => onDrillDown(selectedMonth, selectedYear, TransactionType.INCOME, item.method)}
                  className="w-full flex justify-between items-center p-2 hover:bg-emerald-50 rounded-lg transition-colors group text-left"
                >
                   <span className="text-sm font-medium text-slate-600 group-hover:text-emerald-700">{item.method}</span>
                   <span className="text-sm font-bold text-slate-800">{fmt(item.amount)}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Expense Methods */}
        {paymentMethodStats.expense.length > 0 && (
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-red-100">
            <h4 className="text-xs font-bold text-red-600 uppercase mb-3 border-b border-red-50 pb-2">
              Gastos por vía
            </h4>
            <div className="space-y-2">
              {paymentMethodStats.expense.map((item) => (
                <button 
                  key={item.method}
                  onClick={() => onDrillDown(selectedMonth, selectedYear, TransactionType.EXPENSE, item.method)}
                  className="w-full flex justify-between items-center p-2 hover:bg-red-50 rounded-lg transition-colors group text-left"
                >
                   <span className="text-sm font-medium text-slate-600 group-hover:text-red-700">{item.method}</span>
                   <span className="text-sm font-bold text-slate-800">{fmt(item.amount)}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Breakdown by Company (Expenses Only) */}
      {companyExpenseData.length > 0 && (
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
                <h3 className="font-bold text-slate-700 mb-4">Gastos por Empresa</h3>
                <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={companyExpenseData}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={80}
                                paddingAngle={5}
                                dataKey="value"
                            >
                                {companyExpenseData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip formatter={(val: number) => fmt(val)} />
                            <Legend verticalAlign="bottom" height={36}/>
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </div>
      )}
      
      {filteredData.length === 0 && (
          <div className="text-center text-slate-400 py-10">
              No hay datos para este mes.
          </div>
      )}
    </div>
  );
};