
import React from 'react';
import { Expense, TransactionType } from '../types';
import { ICONS } from '../constants';

interface Props {
  expenses: Expense[];
  onDelete: (id: string) => void;
}

export const RecentExpenses: React.FC<Props> = ({ expenses, onDelete }) => {
  if (expenses.length === 0) {
    return (
      <div className="text-center py-10 text-slate-400 bg-white rounded-2xl border border-dashed border-slate-200">
        <p>No hay movimientos</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-end px-1">
         <h3 className="text-lg font-bold text-slate-800">Últimos Movimientos</h3>
         <span className="text-xs text-slate-400 font-medium">{expenses.length} registros</span>
      </div>
      
      <div className="space-y-3">
        {expenses.map((item) => {
          const isIncome = item.type === TransactionType.INCOME;
          return (
            <div key={item.id} className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex justify-between items-center animate-in fade-in slide-in-from-bottom-2 duration-300 relative">
                <div className="flex-1 min-w-0 pr-4">
                <div className="flex items-center gap-2 mb-1">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide ${
                    item.company === 'Maestros de a Pie' ? 'bg-orange-50 text-orange-700 border border-orange-100' :
                    item.company === 'Petit Lab' ? 'bg-purple-50 text-purple-700 border border-purple-100' :
                    'bg-sky-50 text-sky-700 border border-sky-100'
                    }`}>
                    {item.company}
                    </span>
                    <span className="text-xs text-slate-400">{item.date}</span>
                </div>
                <p className="font-medium text-slate-700 truncate">{item.category}</p>
                <p className="text-sm text-slate-500 truncate">{item.subcategory}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                <span className={`text-lg font-bold ${isIncome ? 'text-emerald-600' : 'text-slate-900'}`}>
                    {isIncome ? '+' : '-'}{item.amount.toFixed(2)}€
                </span>
                <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(item.id);
                    }}
                    className="relative z-10 text-slate-300 hover:text-red-500 transition-colors p-2 -mr-2"
                    aria-label="Borrar"
                >
                    <span dangerouslySetInnerHTML={{ __html: ICONS.TRASH }} className="w-4 h-4" />
                </button>
                </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
