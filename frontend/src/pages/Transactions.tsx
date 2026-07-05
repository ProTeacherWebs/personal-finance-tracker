import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { ArrowUpRight, ArrowDownRight, Calendar, Tag, FileText, Filter } from 'lucide-react';

interface TransactionItem {
  id: number;
  amount: number;
  category: string;
  note?: string;
  date: string;
  type: 'income' | 'expense';
}

const Transactions: React.FC = () => {
  const [transactions, setTransactions] = useState<TransactionItem[]>([]);
  const [filter, setFilter] = useState<'all' | 'income' | 'expense'>('all');
  const [loading, setLoading] = useState(true);

  const fetchTransactions = async () => {
    try {
      const response = await api.get('/transactions/history');
      
      // Форматируем доходы и расходы в один плоский массив с пометкой типа
      const formattedIncomes = response.data.incomes.map((item: any) => ({ ...item, type: 'income' }));
      const formattedExpenses = response.data.expenses.map((item: any) => ({ ...item, type: 'expense' }));
      
      // Объединяем и сортируем по дате от самых свежих к старым
      const allTransactions = [...formattedIncomes, ...formattedExpenses].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      );

      setTransactions(allTransactions);
    } catch (error) {
      console.error('Ошибка при загрузке истории:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  // Фильтруем массив в зависимости от выбора пользователя
  const filteredTransactions = transactions.filter(t => {
    if (filter === 'all') return true;
    return t.type === filter;
  });

  if (loading) {
    return <div className="text-slate-400 text-center py-12">Загрузка истории операций...</div>;
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* ЗАГОЛОВОК И УПРАВЛЕНИЕ */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-100">История операций</h1>
          <p className="text-slate-400 text-sm mt-1">Полный список ваших доходов и расходов с фильтрацией</p>
        </div>

        {/* ФИЛЬТРЫ */}
        <div className="flex items-center gap-2 bg-slate-900 p-1 rounded-xl border border-slate-800 self-start sm:self-center">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all ${filter === 'all' ? 'bg-emerald-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-slate-200'}`}
          >
            Все
          </button>
          <button
            onClick={() => setFilter('income')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all ${filter === 'income' ? 'bg-emerald-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-slate-200'}`}
          >
            Доходы
          </button>
          <button
            onClick={() => setFilter('expense')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all ${filter === 'expense' ? 'bg-emerald-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-slate-200'}`}
          >
            Расходы
          </button>
        </div>
      </div>

      {/* ТАБЛИЦА ТРАНЗАКЦИЙ */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden">
        {filteredTransactions.length === 0 ? (
          <div className="text-center py-16 text-slate-500 text-sm">
            Записей не найдено. Добавьте операции на Главной панели.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/50 text-slate-400 text-xs font-semibold uppercase tracking-wider">
                  <th className="py-4 px-6">Тип / Сумма</th>
                  <th className="py-4 px-6">Категория</th>
                  <th className="py-4 px-6">Дата</th>
                  <th className="py-4 px-6">Комментарий</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300 text-sm">
                {filteredTransactions.map((tx) => (
                  <tr key={`${tx.type}-${tx.id}`} className="hover:bg-slate-800/30 transition-colors">
                    {/* СУММА */}
                    <td className="py-4 px-6 font-medium">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${tx.type === 'income' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
                          {tx.type === 'income' ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                        </div>
                        <span className={`text-base font-bold ${tx.type === 'income' ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {tx.type === 'income' ? '+' : '-'} {tx.amount.toLocaleString('ru-RU')} ₽
                        </span>
                      </div>
                    </td>

                    {/* КАТЕГОРИЯ */}
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2 text-slate-200">
                        <Tag className="w-4 h-4 text-slate-500" />
                        <span>{tx.category}</span>
                      </div>
                    </td>

                    {/* ДАТА */}
                    <td className="py-4 px-6 text-slate-400">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-slate-500" />
                        <span>{new Date(tx.date).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                      </div>
                    </td>

                    {/* КОММЕНТАРИЙ */}
                    <td className="py-4 px-6 text-slate-400 italic">
                      {tx.note ? (
                        <div className="flex items-center gap-2 max-w-xs truncate">
                          <FileText className="w-4 h-4 text-slate-600 flex-shrink-0" />
                          <span className="truncate">{tx.note}</span>
                        </div>
                      ) : (
                        <span className="text-slate-600">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Transactions;