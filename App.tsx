
import React, { useState, useEffect, useMemo } from 'react';
import { Expense, Company, TransactionType, PaymentMethod } from './types';
import { ICONS, COMPANY_OPTIONS } from './constants';
import { saveExpense, getExpenses, deleteExpense, exportToCSV } from './services/storageService';
import { RecentExpenses } from './components/RecentExpenses';
import { AddExpenseForm } from './components/AddExpenseForm';
import { MonthlySummary } from './components/MonthlySummary';
import { FinancialAdvisor } from './components/FinancialAdvisor';
import { Button } from './components/Button';

type ViewState = 'home' | 'add' | 'summary' | 'advisor';
type FilterType = 'ALL' | TransactionType;
type FilterCompany = 'ALL' | Company;
type FilterPaymentMethod = 'ALL' | PaymentMethod;

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('home');
  const [expenses, setExpenses] = useState<Expense[]>([]);
  
  // Filters
  const [filterCompany, setFilterCompany] = useState<FilterCompany>('ALL');
  const [filterType, setFilterType] = useState<FilterType>('ALL');
  const [filterPaymentMethod, setFilterPaymentMethod] = useState<FilterPaymentMethod>('ALL');
  const [filterDate, setFilterDate] = useState<{month: number, year: number} | null>(null);

  useEffect(() => {
    setExpenses(getExpenses());
  }, []);

  const handleAddExpense = (newExpense: Expense) => {
    saveExpense(newExpense);
    setExpenses(getExpenses());
    setView('home');
  };

  const handleDelete = (id: string) => {
    if (window.confirm("¿Estás seguro de que quieres borrar este movimiento?")) {
      // 1. Update UI State immediately (Optimistic update)
      setExpenses(current => current.filter(e => e.id !== id));
      // 2. Update Storage
      deleteExpense(id);
    }
  };

  // Triggered from MonthlySummary to see specific list
  const handleDrillDown = (month: number, year: number, type: TransactionType, method: PaymentMethod) => {
    setFilterDate({ month, year });
    setFilterType(type);
    setFilterPaymentMethod(method);
    setFilterCompany('ALL'); // Optional: reset company or keep it if desired
    setView('home');
  };

  const clearFilters = () => {
    setFilterCompany('ALL');
    setFilterType('ALL');
    setFilterPaymentMethod('ALL');
    setFilterDate(null);
  };

  const filteredExpenses = useMemo(() => {
    return expenses.filter(e => {
        // Standard filters
        const matchCompany = filterCompany === 'ALL' || e.company === filterCompany;
        const matchType = filterType === 'ALL' || e.type === filterType;
        
        // Advanced filters (Drill-down)
        const matchMethod = filterPaymentMethod === 'ALL' || e.paymentMethod === filterPaymentMethod;
        
        let matchDate = true;
        if (filterDate) {
           const d = new Date(e.date);
           matchDate = d.getMonth() === filterDate.month && d.getFullYear() === filterDate.year;
        }

        return matchCompany && matchType && matchMethod && matchDate;
    });
  }, [expenses, filterCompany, filterType, filterPaymentMethod, filterDate]);

  const hasActiveFilters = filterCompany !== 'ALL' || filterType !== 'ALL' || filterPaymentMethod !== 'ALL' || filterDate !== null;

  return (
    <div className="min-h-screen bg-slate-50 flex justify-center">
      <div className="w-full max-w-md bg-white min-h-screen shadow-2xl overflow-hidden flex flex-col relative">
        
        {/* Header */}
        <header className="px-6 py-5 bg-white border-b border-slate-100 sticky top-0 z-20 flex items-center justify-between shadow-sm">
            <div>
                <h1 className="text-xl font-black text-slate-800 tracking-tight">CONTROL GASTOS</h1>
                <p className="text-xs text-slate-500 font-medium">Maestros & Petit Lab</p>
            </div>
            {view === 'home' && (
               <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                 <span className="font-bold text-xs">V2</span>
               </div>
            )}
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-6 scroll-smooth pb-24">
          {view === 'home' && (
            <div className="space-y-6 animate-in fade-in duration-300">
              
              {/* Active Filters Banner */}
              {hasActiveFilters && (
                 <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 flex justify-between items-center animate-in slide-in-from-top-2">
                    <div className="text-xs text-blue-800 space-y-1">
                        <span className="font-bold block uppercase tracking-wide">Filtros Activos:</span>
                        <div className="flex flex-wrap gap-1">
                            {filterDate && <span className="bg-white px-1.5 rounded border border-blue-100">{new Date(filterDate.year, filterDate.month, 1).toLocaleString('es-ES', { month: 'short', year: '2-digit' })}</span>}
                            {filterType !== 'ALL' && <span className="bg-white px-1.5 rounded border border-blue-100">{filterType === TransactionType.INCOME ? 'Ingresos' : 'Gastos'}</span>}
                            {filterCompany !== 'ALL' && <span className="bg-white px-1.5 rounded border border-blue-100">{filterCompany}</span>}
                            {filterPaymentMethod !== 'ALL' && <span className="bg-white px-1.5 rounded border border-blue-100">{filterPaymentMethod}</span>}
                        </div>
                    </div>
                    <button 
                        onClick={clearFilters}
                        className="text-xs font-bold text-blue-600 hover:text-blue-800 bg-white px-3 py-1.5 rounded-lg shadow-sm border border-blue-100"
                    >
                        Borrar
                    </button>
                 </div>
              )}

              {/* FILTROS BASICOS (Solo si no hay filtros avanzados activos para no saturar) */}
              {!filterDate && (
                <div className="flex gap-2 bg-slate-50 p-2 rounded-xl border border-slate-100 overflow-x-auto no-scrollbar">
                    <select 
                        value={filterCompany} 
                        onChange={(e) => setFilterCompany(e.target.value as FilterCompany)}
                        className="bg-white text-xs font-bold text-slate-600 border border-slate-200 rounded-lg px-2 py-2 outline-none focus:border-blue-500"
                    >
                        <option value="ALL">Todas las empresas</option>
                        {COMPANY_OPTIONS.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>

                    <select 
                        value={filterType} 
                        onChange={(e) => setFilterType(e.target.value as FilterType)}
                        className="bg-white text-xs font-bold text-slate-600 border border-slate-200 rounded-lg px-2 py-2 outline-none focus:border-blue-500"
                    >
                        <option value="ALL">Todo (Gasto/Ingreso)</option>
                        <option value={TransactionType.EXPENSE}>Solo Gastos</option>
                        <option value={TransactionType.INCOME}>Solo Ingresos</option>
                    </select>
                </div>
              )}

              {/* Action Buttons (Hidden if filtering history) */}
              {!filterDate && (
                  <div className="pt-2">
                    <Button 
                        fullWidth 
                        onClick={() => setView('add')}
                        icon={ICONS.PLUS}
                        className="h-14 text-lg shadow-blue-200/50"
                    >
                        Añadir Movimiento
                    </Button>
                  </div>
              )}

              {/* Stats & Export (Hidden if filtering history) */}
              {!filterDate && (
                  <div className="grid grid-cols-2 gap-4">
                      <button 
                        onClick={() => setView('summary')}
                        className="p-4 bg-indigo-50 rounded-2xl border border-indigo-100 text-left hover:bg-indigo-100 transition-colors"
                      >
                          <div className="flex items-center gap-2 mb-2">
                            <span className="p-1.5 bg-white rounded-md text-indigo-600 shadow-sm" dangerouslySetInnerHTML={{__html: ICONS.CHART}} />
                            <span className="font-bold text-indigo-900 text-sm">Resumen</span>
                          </div>
                          <span className="text-xs text-indigo-600 font-medium">Ver balance mensual</span>
                      </button>
                      
                      <button 
                        onClick={() => setView('advisor')}
                        className="p-4 bg-violet-50 rounded-2xl border border-violet-100 text-left hover:bg-violet-100 transition-colors"
                      >
                          <div className="flex items-center gap-2 mb-2">
                            <span className="p-1.5 bg-white rounded-md text-violet-600 shadow-sm" dangerouslySetInnerHTML={{__html: ICONS.BRAIN}} />
                            <span className="font-bold text-violet-900 text-sm">Asesor IA</span>
                          </div>
                          <span className="text-xs text-violet-600 font-medium">Análisis y Ahorro</span>
                      </button>
                  </div>
              )}
              
              {/* Small export link when Advisor is present to save space */}
              {!filterDate && (
                <div className="flex justify-end">
                  <button onClick={exportToCSV} className="text-xs text-slate-400 hover:text-slate-600 underline flex items-center gap-1">
                    <span dangerouslySetInnerHTML={{__html: ICONS.DOWNLOAD}} className="w-3 h-3"/> Exportar CSV
                  </button>
                </div>
              )}

              {/* List */}
              <div className={filterDate ? 'mt-0' : ''}>
                  <RecentExpenses expenses={filteredExpenses} onDelete={handleDelete} />
              </div>
            </div>
          )}

          {view === 'add' && (
            <div className="animate-in slide-in-from-right duration-300">
                <h2 className="text-xl font-bold text-slate-900 mb-6">Nuevo Movimiento</h2>
                <AddExpenseForm onSave={handleAddExpense} onCancel={() => setView('home')} />
            </div>
          )}

          {view === 'summary' && (
            <div className="animate-in slide-in-from-right duration-300">
                <MonthlySummary 
                    expenses={expenses} 
                    onBack={() => setView('home')} 
                    onExport={exportToCSV}
                    onDrillDown={handleDrillDown}
                />
            </div>
          )}

          {view === 'advisor' && (
            <div className="animate-in slide-in-from-right duration-300">
                <FinancialAdvisor 
                    expenses={expenses} 
                    onBack={() => setView('home')} 
                />
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default App;
