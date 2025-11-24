
import React, { useMemo, useState } from 'react';
import { Expense, TransactionType, Company, FinancialGoal, GoalType } from '../types';
import { getGoals, saveGoal, deleteGoal } from '../services/storageService';
import { getHistoricalTrends, generateSmartInsights } from '../services/analysisService';
import { Button } from './Button';
import { ICONS, COMPANY_OPTIONS } from '../constants';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, 
  LineChart, Line, PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';

interface Props {
  expenses: Expense[];
  onBack: () => void;
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ec4899'];

export const FinancialAdvisor: React.FC<Props> = ({ expenses, onBack }) => {
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'GOALS'>('OVERVIEW');
  
  // Date Context: Current Month
  const today = new Date();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();

  // --- DATA PROCESSING ---
  const trends = useMemo(() => getHistoricalTrends(expenses), [expenses]);
  const insights = useMemo(() => generateSmartInsights(expenses, currentMonth, currentYear), [expenses, currentMonth, currentYear]);
  
  // Current Month Totals
  const currentStats = useMemo(() => {
    const subset = expenses.filter(e => {
      const d = new Date(e.date);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    });

    let totalInc = 0, totalExp = 0;
    const byComp: any[] = [];
    const compMap: Record<string, {inc: number, exp: number}> = {};

    subset.forEach(e => {
      if (!compMap[e.company]) compMap[e.company] = { inc: 0, exp: 0 };
      if (e.type === TransactionType.INCOME) {
        totalInc += e.amount;
        compMap[e.company].inc += e.amount;
      } else {
        totalExp += e.amount;
        compMap[e.company].exp += e.amount;
      }
    });

    Object.keys(compMap).forEach(c => {
      byComp.push({ name: c, Ingresos: compMap[c].inc, Gastos: compMap[c].exp });
    });

    return { totalInc, totalExp, byComp };
  }, [expenses, currentMonth, currentYear]);

  // --- GOALS LOGIC ---
  const [goals, setGoals] = useState<FinancialGoal[]>(getGoals());
  const [newGoal, setNewGoal] = useState<{amount: string, type: GoalType}>({ amount: '', type: GoalType.MAX_EXPENSE });

  const handleAddGoal = () => {
    if (!newGoal.amount) return;
    const g: FinancialGoal = {
      id: Date.now().toString(),
      type: newGoal.type,
      targetAmount: parseFloat(newGoal.amount),
      period: 'MONTHLY'
    };
    saveGoal(g);
    setGoals(getGoals());
    setNewGoal({ ...newGoal, amount: '' });
  };

  const handleDeleteGoal = (id: string) => {
    deleteGoal(id);
    setGoals(getGoals());
  };

  const checkGoalStatus = (g: FinancialGoal) => {
    // Simple check against current month totals
    // (In a real app, we would filter by category/company if specified in the goal)
    let currentVal = 0;
    if (g.type === GoalType.MAX_EXPENSE) currentVal = currentStats.totalExp;
    if (g.type === GoalType.MIN_INCOME) currentVal = currentStats.totalInc;
    if (g.type === GoalType.SAVINGS_TARGET) currentVal = currentStats.totalInc - currentStats.totalExp;

    const pct = Math.min((currentVal / g.targetAmount) * 100, 100);
    const isBad = g.type === GoalType.MAX_EXPENSE ? currentVal > g.targetAmount : currentVal < g.targetAmount;
    
    return { currentVal, pct, isBad };
  };

  // --- RENDER HELPERS ---
  const fmt = (n: number) => new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n);

  return (
    <div className="space-y-6 pb-10">
      {/* HEADER */}
      <div className="flex items-center justify-between">
        <Button variant="secondary" onClick={onBack} className="!px-3">← Volver</Button>
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <span className="text-indigo-600" dangerouslySetInnerHTML={{__html: ICONS.BRAIN}} />
          Asesor Financiero
        </h2>
        <div className="w-10" /> {/* Spacer */}
      </div>

      {/* TABS */}
      <div className="flex p-1 bg-white border border-slate-200 rounded-xl">
        <button 
          onClick={() => setActiveTab('OVERVIEW')}
          className={`flex-1 py-2 text-sm font-bold rounded-lg transition-colors ${activeTab === 'OVERVIEW' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-500'}`}
        >
          Análisis & Tendencias
        </button>
        <button 
          onClick={() => setActiveTab('GOALS')}
          className={`flex-1 py-2 text-sm font-bold rounded-lg transition-colors ${activeTab === 'GOALS' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-500'}`}
        >
          Objetivos
        </button>
      </div>

      {activeTab === 'OVERVIEW' && (
        <div className="space-y-6 animate-in fade-in duration-500">
          
          {/* 1. INSIGHTS AUTOMÁTICOS */}
          <div className="bg-gradient-to-br from-indigo-600 to-violet-600 rounded-2xl p-6 text-white shadow-xl">
            <h3 className="font-bold text-indigo-100 uppercase text-xs mb-4 tracking-wider">Diagnóstico del Mes</h3>
            <div className="space-y-3">
              {insights.length > 0 ? insights.map((ins, idx) => (
                <div key={idx} className="flex gap-3 items-start">
                  <div className={`mt-1 min-w-[8px] h-2 rounded-full ${
                    ins.type === 'positive' ? 'bg-emerald-400' : 
                    ins.type === 'negative' ? 'bg-red-400' : 
                    ins.type === 'warning' ? 'bg-amber-400' : 'bg-slate-300'
                  }`} />
                  <p className="text-sm font-medium leading-relaxed opacity-95">{ins.message}</p>
                </div>
              )) : (
                <p className="text-indigo-200 text-sm">No hay suficientes datos este mes para generar consejos.</p>
              )}
            </div>
          </div>

          {/* 2. VISUALIZACIÓN COMPAÑÍAS */}
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
            <h3 className="font-bold text-slate-700 mb-4">Rendimiento por Marca</h3>
            <div className="h-64 w-full text-xs">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={currentStats.byComp} layout="vertical" margin={{ left: 10 }}>
                  <XAxis type="number" hide />
                  <YAxis dataKey="name" type="category" width={100} tick={{fill: '#64748b', fontSize: 11}} />
                  <Tooltip formatter={(val: number) => fmt(val)} contentStyle={{borderRadius: '8px'}} />
                  <Legend />
                  <Bar dataKey="Ingresos" fill="#10b981" radius={[0, 4, 4, 0]} barSize={20} />
                  <Bar dataKey="Gastos" fill="#ef4444" radius={[0, 4, 4, 0]} barSize={20} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 3. TENDENCIA HISTÓRICA */}
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
            <h3 className="font-bold text-slate-700 mb-4">Evolución Beneficio (6 meses)</h3>
            <div className="h-52 w-full text-xs">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trends}>
                  <defs>
                    <linearGradient id="colorSavings" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="month" tick={{fill: '#94a3b8'}} axisLine={false} tickLine={false} />
                  <Tooltip formatter={(val: number) => fmt(val)} />
                  <Area type="monotone" dataKey="savings" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorSavings)" name="Margen Neto" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>
      )}

      {activeTab === 'GOALS' && (
        <div className="space-y-6 animate-in fade-in duration-500">
           
           {/* ADD GOAL */}
           <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
             <h3 className="font-bold text-slate-700 mb-3">Definir Nuevo Objetivo Mensual</h3>
             <div className="flex gap-2 mb-3">
                <select 
                  value={newGoal.type}
                  onChange={e => setNewGoal({...newGoal, type: e.target.value as GoalType})}
                  className="flex-1 bg-slate-50 border border-slate-200 text-xs font-bold text-slate-600 rounded-xl p-3 outline-none"
                >
                  {Object.values(GoalType).map(t => <option key={t} value={t}>{t}</option>)}
                </select>
                <input 
                  type="number" 
                  placeholder="Importe (€)" 
                  value={newGoal.amount}
                  onChange={e => setNewGoal({...newGoal, amount: e.target.value})}
                  className="w-24 bg-slate-50 border border-slate-200 text-sm font-bold text-slate-800 rounded-xl p-3 outline-none text-center"
                />
             </div>
             <Button fullWidth onClick={handleAddGoal} disabled={!newGoal.amount}>Añadir Objetivo</Button>
           </div>

           {/* LIST GOALS */}
           <div className="space-y-3">
             {goals.map(g => {
               const status = checkGoalStatus(g);
               const barColor = g.type === GoalType.MAX_EXPENSE 
                  ? (status.isBad ? 'bg-red-500' : 'bg-emerald-500') 
                  : (status.isBad ? 'bg-red-500' : 'bg-emerald-500');
               
               return (
                 <div key={g.id} className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 relative overflow-hidden">
                    <div className="flex justify-between items-start mb-2 relative z-10">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">{g.type}</span>
                        <p className="font-bold text-slate-800 text-lg">
                          {fmt(status.currentVal)} <span className="text-slate-400 text-sm">/ {fmt(g.targetAmount)}</span>
                        </p>
                      </div>
                      <button onClick={() => handleDeleteGoal(g.id)} className="text-slate-300 hover:text-red-500">
                        <span dangerouslySetInnerHTML={{__html: ICONS.TRASH}} className="w-4 h-4" />
                      </button>
                    </div>
                    
                    {/* Progress Bar */}
                    <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden relative z-10">
                      <div 
                        className={`h-full transition-all duration-500 ${barColor}`} 
                        style={{ width: `${status.pct}%` }}
                      />
                    </div>

                    {/* Feedback Text */}
                    <p className="text-xs mt-2 font-medium text-slate-500 relative z-10">
                      {g.type === GoalType.MAX_EXPENSE 
                        ? (status.isBad ? '⚠️ Te has pasado del presupuesto.' : '✅ Estás dentro del límite.')
                        : (status.isBad ? '⚠️ Aún no has alcanzado el objetivo.' : '✅ Objetivo cumplido.')
                      }
                    </p>
                 </div>
               )
             })}

             {goals.length === 0 && (
               <div className="text-center text-slate-400 py-10">
                 No tienes objetivos definidos.
               </div>
             )}
           </div>
        </div>
      )}

    </div>
  );
};
