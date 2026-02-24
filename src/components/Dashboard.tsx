import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  PieChart as PieChartIcon, 
  ArrowUpRight, 
  ArrowDownRight,
  AlertCircle
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  PieChart,
  Pie
} from 'recharts';
import { format, startOfMonth, endOfMonth, isWithinInterval, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import { User, Transaction } from '../types';
import { cn } from '../lib/utils';
import { COUNTRIES } from '../constants/countries';

export default function Dashboard({ user, token }: { user: User | null, token: string | null }) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  const currencySymbol = COUNTRIES.find(c => c.code === user?.country_code)?.symbol || '€';

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const res = await fetch('/api/transactions', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setTransactions(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const now = new Date();
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);

  const currentMonthTransactions = transactions.filter(t => {
    const date = parseISO(t.date);
    return isWithinInterval(date, { start: monthStart, end: monthEnd });
  });

  const totalIncome = currentMonthTransactions
    .filter(t => t.type === 'income')
    .reduce((acc, t) => acc + t.amount, 0);

  const totalExpense = currentMonthTransactions
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => acc + t.amount, 0);

  const balance = totalIncome - totalExpense;

  // Category breakdown for pie chart
  const categoryData = currentMonthTransactions
    .filter(t => t.type === 'expense')
    .reduce((acc: any[], t) => {
      const existing = acc.find(item => item.name === t.category);
      if (existing) {
        existing.value += t.amount;
      } else {
        acc.push({ name: t.category, value: t.amount });
      }
      return acc;
    }, []);

  const COLORS = ['#10b981', '#ef4444', '#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899'];

  const spendingLimitExceeded = user?.spending_limit && totalExpense > user.spending_limit;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">Resumen de {format(now, 'MMMM yyyy', { locale: es })}</h2>
          <p className="text-zinc-500 dark:text-zinc-400">Aquí tienes un vistazo de tus finanzas este mes.</p>
        </div>
        {spendingLimitExceeded && (
          <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-950/30 text-red-500 rounded-xl border border-red-100 dark:border-red-900/50 animate-pulse">
            <AlertCircle className="w-5 h-5" />
            <span className="text-sm font-semibold">¡Límite de gastos superado!</span>
          </div>
        )}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard 
          title="Ingresos" 
          amount={totalIncome} 
          icon={<TrendingUp className="w-6 h-6" />} 
          color="text-emerald-500" 
          bgColor="bg-emerald-50 dark:bg-emerald-950/30"
          currencySymbol={currencySymbol}
        />
        <StatCard 
          title="Gastos" 
          amount={totalExpense} 
          icon={<TrendingDown className="w-6 h-6" />} 
          color="text-red-500" 
          bgColor="bg-red-50 dark:bg-red-950/30"
          currencySymbol={currencySymbol}
        />
        <StatCard 
          title="Balance" 
          amount={balance} 
          icon={<DollarSign className="w-6 h-6" />} 
          color={balance >= 0 ? "text-emerald-500" : "text-red-500"} 
          bgColor={balance >= 0 ? "bg-emerald-50 dark:bg-emerald-950/30" : "bg-red-50 dark:bg-red-950/30"}
          currencySymbol={currencySymbol}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Chart */}
        <div className="p-6 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold">Gastos por Categoría</h3>
            <PieChartIcon className="w-5 h-5 text-zinc-400" />
          </div>
          <div className="h-80">
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-zinc-500">
                <p>No hay gastos registrados este mes.</p>
              </div>
            )}
          </div>
          <div className="grid grid-cols-2 gap-2 mt-4">
            {categoryData.map((item, index) => (
              <div key={item.name} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                <span className="text-xs text-zinc-500 truncate">{item.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Weekly Stats & Savings */}
        <div className="space-y-6">
          <div className="p-6 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800">
            <h3 className="text-lg font-bold mb-4">Estadísticas Automáticas</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-2xl">
                <div>
                  <p className="text-sm text-zinc-500">Promedio semanal</p>
                  <p className="text-xl font-bold">{currencySymbol}{(totalExpense / 4).toFixed(2)}</p>
                </div>
                <div className="p-2 bg-zinc-100 dark:bg-zinc-800 rounded-lg">
                  <TrendingDown className="w-5 h-5 text-red-500" />
                </div>
              </div>
              <div className="flex items-center justify-between p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-2xl">
                <div>
                  <p className="text-sm text-zinc-500">Ahorro estimado</p>
                  <p className="text-xl font-bold">{currencySymbol}{Math.max(0, balance).toFixed(2)}</p>
                </div>
                <div className="p-2 bg-zinc-100 dark:bg-zinc-800 rounded-lg">
                  <TrendingUp className="w-5 h-5 text-emerald-500" />
                </div>
              </div>
            </div>
          </div>

          <div className="p-6 bg-emerald-500 rounded-3xl text-white">
            <h3 className="text-lg font-bold mb-2">Meta de Ahorro</h3>
            <p className="text-emerald-100 text-sm mb-4">Tu objetivo mensual es de {currencySymbol}{user?.savings_goal || 0}</p>
            <div className="w-full bg-emerald-600 rounded-full h-3 mb-2">
              <div 
                className="bg-white h-3 rounded-full transition-all duration-500" 
                style={{ width: `${Math.min(100, (balance / (user?.savings_goal || 1)) * 100)}%` }}
              />
            </div>
            <p className="text-xs text-right text-emerald-100">
              {Math.round(Math.min(100, (balance / (user?.savings_goal || 1)) * 100))}% completado
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, amount, icon, color, bgColor, currencySymbol }: { 
  title: string, 
  amount: number, 
  icon: React.ReactNode, 
  color: string,
  bgColor: string,
  currencySymbol: string
}) {
  return (
    <div className="p-6 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 flex items-center gap-4">
      <div className={cn("p-4 rounded-2xl", bgColor, color)}>
        {icon}
      </div>
      <div>
        <p className="text-sm text-zinc-500 font-medium">{title}</p>
        <p className={cn("text-2xl font-bold", color)}>
          {amount < 0 ? '-' : ''}{currencySymbol}{Math.abs(amount).toLocaleString()}
        </p>
      </div>
    </div>
  );
}
