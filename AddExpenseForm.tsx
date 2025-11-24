import React, { useState, useEffect, useCallback } from 'react';
import { Company, Expense, PaymentMethod, TransactionType } from '../types';
import { COMPANY_OPTIONS, PAYMENT_METHODS, getCategoriesByType } from '../constants';
import { Button } from './Button';
import { VoiceInput } from './VoiceInput';
import { parseExpenseCommand } from '../services/parserService';

interface Props {
  onSave: (expense: Expense) => void;
  onCancel: () => void;
}

export const AddExpenseForm: React.FC<Props> = ({ onSave, onCancel }) => {
  // --- Form State ---
  const [type, setType] = useState<TransactionType>(TransactionType.EXPENSE);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [company, setCompany] = useState<Company>(Company.PERSONAL);
  const [category, setCategory] = useState<string>('');
  const [subcategory, setSubcategory] = useState('');
  const [amount, setAmount] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PaymentMethod.CARD);
  const [description, setDescription] = useState('');
  
  // --- Command / Voice State ---
  const [commandText, setCommandText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  // Determine which categories to show based on Type and Company
  const currentCategories = getCategoriesByType(company, type);

  // Auto-select first category when company or type changes
  useEffect(() => {
    const available = currentCategories || [];
    if (available.length > 0 && !available.includes(category)) {
      setCategory(available[0]);
    }
  }, [company, type, category, currentCategories]);

  // --- Core Parsing Logic ---
  const processCommand = useCallback(async (text: string) => {
    if (!text.trim()) return;
    
    setIsProcessing(true);
    try {
      const parsed = await parseExpenseCommand(text);
      
      console.log("✅ Parsed Data:", parsed);

      // Auto-fill fields
      if (parsed.company) setCompany(parsed.company);
      if (parsed.amount) setAmount(parsed.amount.toString());
      if (parsed.subcategory) setSubcategory(parsed.subcategory);
      
      // Handle Category logic
      if (parsed.category) {
        setCategory(parsed.category);
      }
      
    } catch (error) {
      console.error("Error processing command:", error);
    } finally {
      setIsProcessing(false);
    }
  }, []);

  const handleVoiceReceived = useCallback((text: string) => {
    setCommandText(text); 
    processCommand(text); 
  }, [processCommand]);

  const handleTextBlur = () => {
    if (commandText) processCommand(commandText);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || parseFloat(amount) <= 0) {
      alert("Por favor, introduce un importe válido.");
      return;
    }

    // Generate ID safely (fallback for non-secure contexts)
    const generateId = () => {
      if (typeof crypto !== 'undefined' && crypto.randomUUID) {
        return crypto.randomUUID();
      }
      return Date.now().toString(36) + Math.random().toString(36).substr(2);
    };

    const newExpense: Expense = {
      id: generateId(),
      type,
      date,
      company,
      category,
      subcategory,
      amount: parseFloat(amount),
      paymentMethod,
      description: description || commandText,
    };

    onSave(newExpense);
  };

  const isExpense = type === TransactionType.EXPENSE;

  return (
    <div className="space-y-6">
      
      {/* TIPO DE MOVIMIENTO (Tabs) */}
      <div className="flex bg-slate-100 p-1 rounded-xl">
        <button
          type="button"
          onClick={() => setType(TransactionType.EXPENSE)}
          className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${
            isExpense ? 'bg-white text-red-600 shadow-sm' : 'text-slate-500 hover:bg-slate-200'
          }`}
        >
          GASTO (-)
        </button>
        <button
          type="button"
          onClick={() => setType(TransactionType.INCOME)}
          className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${
            !isExpense ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:bg-slate-200'
          }`}
        >
          INGRESO (+)
        </button>
      </div>

      {/* --- ENTRADA INTELIGENTE --- */}
      <div className={`p-4 rounded-2xl border relative shadow-sm transition-colors ${
        isExpense ? 'bg-red-50 border-red-100' : 'bg-emerald-50 border-emerald-100'
      }`}>
        <label className={`text-xs font-bold uppercase mb-2 block flex justify-between ${
            isExpense ? 'text-red-600' : 'text-emerald-600'
        }`}>
          <span>Dictar o Escribir {isExpense ? 'Gasto' : 'Ingreso'}</span>
          {isProcessing && <span className="animate-pulse">Procesando...</span>}
        </label>
        
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <textarea
              value={commandText}
              onChange={(e) => setCommandText(e.target.value)}
              onBlur={handleTextBlur}
              placeholder={isExpense ? "Ej: Petit Lab, Talleres, Taller de verano, 150 euros" : "Ej: Personal, Nómina, Mensualidad, 1500 euros"}
              className="w-full p-3 text-sm bg-white border border-slate-200 rounded-xl focus:ring-2 outline-none resize-none h-24"
              style={{ 
                  borderColor: isExpense ? '#fecaca' : '#a7f3d0',
                  boxShadow: 'none'
              }}
            />
          </div>
          
          <div className="flex flex-col items-center justify-start pt-1">
             <VoiceInput onTextReceived={handleVoiceReceived} />
             <span className={`text-[10px] font-medium mt-1 ${isExpense ? 'text-red-600' : 'text-emerald-600'}`}>Grabar</span>
          </div>
        </div>
      </div>

      {/* --- FORMULARIO --- */}
      <form onSubmit={handleSubmit} className="space-y-5 animate-in slide-in-from-bottom-4 duration-500">
        
        {/* Fila 1: Empresa y Fecha */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-500 uppercase">Empresa</label>
            <select 
              value={company}
              onChange={(e) => setCompany(e.target.value as Company)}
              className="w-full p-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-medium text-slate-700"
            >
              {COMPANY_OPTIONS.map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-500 uppercase">Fecha</label>
            <input 
              type="date" 
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full p-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-slate-700"
            />
          </div>
        </div>

        {/* Fila 2: Categoría */}
        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-500 uppercase">
             {isExpense ? 'Línea de Gasto' : 'Tipo de Ingreso'}
          </label>
          <select 
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full p-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-slate-700"
          >
            {currentCategories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        {/* Fila 3: Subcategoría */}
        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-500 uppercase">Concepto / Actividad</label>
          <input 
            type="text" 
            value={subcategory}
            onChange={(e) => setSubcategory(e.target.value)}
            placeholder="Ej: Material de papelería"
            className="w-full p-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none placeholder-slate-300"
          />
        </div>

        {/* Fila 4: Importe */}
        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-500 uppercase">Importe (€)</label>
          <input 
            type="number" 
            step="0.01"
            inputMode="decimal"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            className={`w-full p-4 text-3xl font-bold text-center bg-white border rounded-xl focus:ring-2 outline-none shadow-sm ${
                isExpense ? 'text-red-600 border-red-100 focus:ring-red-500' : 'text-emerald-600 border-emerald-100 focus:ring-emerald-500'
            }`}
          />
        </div>

        {/* Opciones Avanzadas */}
        <div className="pt-2">
          <details className="group">
            <summary className="cursor-pointer list-none text-sm text-slate-500 font-medium hover:text-blue-600 flex items-center gap-2">
              <span className="group-open:rotate-90 transition-transform">▸</span>
              Más opciones (Método de pago, Notas)
            </summary>
            <div className="space-y-4 pt-4 pl-4 border-l-2 border-slate-100 mt-2">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 uppercase">Método de Pago</label>
                <select 
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                  className="w-full p-3 bg-white border border-slate-200 rounded-xl text-slate-700 outline-none"
                >
                  {PAYMENT_METHODS.map(m => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 uppercase">Notas</label>
                <textarea 
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={2}
                  className="w-full p-3 bg-white border border-slate-200 rounded-xl text-slate-700 outline-none"
                  placeholder="Detalles adicionales..."
                />
              </div>
            </div>
          </details>
        </div>

        {/* Botones de Acción */}
        <div className="flex gap-3 pt-4">
          <Button type="button" variant="secondary" onClick={onCancel} className="flex-1">
            Cancelar
          </Button>
          <Button type="submit" fullWidth className={`flex-[2] ${isExpense ? 'bg-red-600 hover:bg-red-700 shadow-red-200' : 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-200'}`}>
            Guardar {isExpense ? 'Gasto' : 'Ingreso'}
          </Button>
        </div>
      </form>
    </div>
  );
};