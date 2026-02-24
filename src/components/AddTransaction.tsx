import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  PlusCircle, 
  TrendingUp, 
  TrendingDown, 
  Calendar as CalendarIcon, 
  Tag, 
  FileText, 
  Loader2,
  CheckCircle2,
  RefreshCw
} from 'lucide-react';
import { format } from 'date-fns';
import { User } from '../types';
import { cn } from '../lib/utils';
import { COUNTRIES } from '../constants/countries';

export default function AddTransaction({ user, token }: { user: User | null, token: string | null }) {
  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [description, setDescription] = useState('');
  const [frequency, setFrequency] = useState<'once' | 'daily' | 'weekly' | 'biweekly' | 'monthly'>('once');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const currencySymbol = COUNTRIES.find(c => c.code === user?.country_code)?.symbol || '€';

  const categories = type === 'income' 
    ? ['Salario', 'Negocio', 'Trading', 'Venta', 'Regalo', 'Otros']
    : ['Comida', 'Transporte', 'Vivienda', 'Entretenimiento', 'Inversión', 'Salud', 'Otros'];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          type,
          amount: parseFloat(amount),
          category,
          date,
          description,
          frequency: type === 'income' ? frequency : 'once'
        }),
      });

      if (!res.ok) throw new Error('Error al guardar');
      
      setSuccess(true);
      setTimeout(() => {
        navigate('/');
      }, 1500);
    } catch (err) {
      console.error(err);
      alert('Error al guardar la transacción');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
        <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-950/30 rounded-full flex items-center justify-center text-emerald-500 animate-bounce">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <h2 className="text-2xl font-bold">¡Registro Guardado!</h2>
        <p className="text-zinc-500 dark:text-zinc-400">Redirigiendo al dashboard...</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Nuevo Registro</h2>
        <p className="text-zinc-500 dark:text-zinc-400">Agrega un nuevo ingreso o gasto a tu cuenta.</p>
      </div>

      <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 overflow-hidden shadow-xl shadow-zinc-200/50 dark:shadow-none">
        {/* Type Selector */}
        <div className="flex p-2 bg-zinc-50 dark:bg-zinc-800/50 border-b border-zinc-200 dark:border-zinc-800">
          <button 
            onClick={() => { setType('expense'); setCategory(''); }}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold transition-all",
              type === 'expense' 
                ? "bg-red-500 text-white shadow-lg shadow-red-500/30" 
                : "text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
            )}
          >
            <TrendingDown className="w-5 h-5" />
            Gasto
          </button>
          <button 
            onClick={() => { setType('income'); setCategory(''); }}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold transition-all",
              type === 'income' 
                ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/30" 
                : "text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
            )}
          >
            <TrendingUp className="w-5 h-5" />
            Ingreso
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-2">Monto</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center text-zinc-400 font-bold">
                  {currencySymbol}
                </span>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-transparent focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                  placeholder="0.00"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Fecha</label>
              <div className="relative">
                <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-transparent focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                />
              </div>
            </div>
          </div>

          {type === 'income' && (
            <div>
              <label className="block text-sm font-medium mb-2 flex items-center gap-2">
                <RefreshCw className="w-4 h-4 text-emerald-500" />
                Frecuencia del Ingreso
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {[
                  { id: 'once', label: 'Único' },
                  { id: 'daily', label: 'Diario' },
                  { id: 'weekly', label: 'Semanal' },
                  { id: 'biweekly', label: 'Quincenal' },
                  { id: 'monthly', label: 'Mensual' }
                ].map(f => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFrequency(f.id as any)}
                    className={cn(
                      "py-2 px-1 rounded-xl border text-xs font-medium transition-all",
                      frequency === f.id 
                        ? "bg-emerald-500 border-emerald-500 text-white" 
                        : "border-zinc-200 dark:border-zinc-800 hover:border-emerald-500 text-zinc-600 dark:text-zinc-400"
                    )}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium mb-2">Categoría</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {categories.map(c => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCategory(c)}
                  className={cn(
                    "py-2 px-3 rounded-xl border text-sm font-medium transition-all",
                    category === c 
                      ? "bg-emerald-500 border-emerald-500 text-white" 
                      : "border-zinc-200 dark:border-zinc-800 hover:border-emerald-500 text-zinc-600 dark:text-zinc-400"
                  )}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Descripción (Opcional)</label>
            <div className="relative">
              <FileText className="absolute left-3 top-3 w-5 h-5 text-zinc-400" />
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-transparent focus:ring-2 focus:ring-emerald-500 outline-none transition-all min-h-[100px]"
                placeholder="Detalles adicionales..."
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !category || !amount}
            className={cn(
              "w-full py-4 text-white font-bold rounded-2xl transition-all flex items-center justify-center gap-2 disabled:opacity-50",
              type === 'income' ? "bg-emerald-500 hover:bg-emerald-600" : "bg-red-500 hover:bg-red-600"
            )}
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (
              <>
                <PlusCircle className="w-5 h-5" />
                Guardar {type === 'income' ? 'Ingreso' : 'Gasto'}
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
