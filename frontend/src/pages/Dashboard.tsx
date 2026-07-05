import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { ArrowUpRight, ArrowDownRight, DollarSign, PlusCircle, Calendar, Tag, FileText } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface Transaction {
  id: number;
  amount: number;
  category: string;
  note?: string;
  date: string;
  source?: string; // Только для доходов
}

const Dashboard: React.FC = () => {
  const [incomes, setIncomes] = useState<Transaction[]>([]);
  const [expenses, setExpenses] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  // Состояния для форм добавления
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Еда');
  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [note, setNote] = useState('');

  // Загрузка данных с бэкенда
  const fetchData = async () => {
    try {
      const response = await api.get('/transactions/history');
      setIncomes(response.data.incomes);
      setExpenses(response.data.expenses);
    } catch (error) {
      console.error('Ошибка при получении транзакций:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Расчет агрегированных показателей
  const totalIncome = incomes.reduce((sum, item) => sum + item.amount, 0);
  const totalExpense = expenses.reduce((sum, item) => sum + item.amount, 0);
  const balance = totalIncome - totalExpense;

  // Сабмит формы транзакции
  const handleAddTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || parseFloat(amount) <= 0) return;

    try {
      if (type === 'income') {
        await api.post('/transactions/income', {
          amount,
          category,
          source: category, // Для простоты источником пишем категорию
          note,
        });
      } else {
        await api.post('/transactions/expense', {
          amount,
          category,
          note,
        });
      }
      // Сбрасываем форму и обновляем данные
      setAmount('');
      setNote('');
      fetchData();
    } catch (error) {
      console.error('Ошибка при добавлении операции:', error);
    }
  };

  // Подготовка данных для графика (объединяем по датам для наглядности)
  const chartData = [...incomes, ...expenses]
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(-7) // берём последние 7 записей
    .map(t => ({
      date: new Date(t.date).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' }),
      'Сумма': t.amount,
    }));

  if (loading) {
    return <div className="text-slate-400 text-center py-12">Загрузка финансовых данных...</div>;
  }

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* ЗАГОЛОВОК */}
      <div>
        <h1 className="text-3xl font-bold text-slate-100">Обзор финансов</h1>
        <p className="text-slate-400 text-sm mt-1">Контролируйте свои доходы, расходы и лимиты в реальном времени</p>
      </div>

      {/* КАРТОЧКИ БАЛАНСА */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Баланс */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex items-center justify-between shadow-xl">
          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Текущий баланс</span>
            <h3 className={`text-3xl font-bold ${balance >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {balance.toLocaleString('ru-RU')} ₽
            </h3>
          </div>
          <div className="p-4 bg-slate-800 rounded-xl text-slate-300">
            <DollarSign className="w-6 h-6" />
          </div>
        </div>

        {/* Доходы */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex items-center justify-between shadow-xl">
          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Всего доходов</span>
            <h3 className="text-3xl font-bold text-emerald-400">+{totalIncome.toLocaleString('ru-RU')} ₽</h3>
          </div>
          <div className="p-4 bg-emerald-500/10 rounded-xl text-emerald-400">
            <ArrowUpRight className="w-6 h-6" />
          </div>
        </div>

        {/* Расходы */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex items-center justify-between shadow-xl">
          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Всего расходов</span>
            <h3 className="text-3xl font-bold text-rose-400">-{totalExpense.toLocaleString('ru-RU')} ₽</h3>
          </div>
          <div className="p-4 bg-rose-500/10 rounded-xl text-rose-400">
            <ArrowDownRight className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* ГРАФИК И ФОРМА */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Визуализация динамики (График) */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl flex flex-col gap-4">
          <h2 className="text-lg font-bold text-slate-200">Динамика последних операций</h2>
          <div className="w-full h-72">
            {chartData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-slate-500 text-sm border border-dashed border-slate-800 rounded-xl">
                Добавьте первые транзакции для построения аналитики
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorSum" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="date" stroke="#64748b" fontSize={12} />
                  <YAxis stroke="#64748b" fontSize={12} />
                  <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#fff' }} />
                  <Area type="monotone" dataKey="Сумма" stroke="#10b981" fillOpacity={1} fill="url(#colorSum)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Быстрое добавление операции */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-200 mb-4">Новая операция</h2>
            <form onSubmit={handleAddTransaction} className="space-y-4">
              {/* Переключатель Типа */}
              <div className="grid grid-cols-2 bg-slate-950 p-1 rounded-xl border border-slate-800">
                <button
                  type="button"
                  onClick={() => { setType('expense'); setCategory('Еда'); }}
                  className={`py-2 text-xs font-medium rounded-lg transition-all ${type === 'expense' ? 'bg-rose-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  Расход
                </button>
                <button
                  type="button"
                  onClick={() => { setType('income'); setCategory('Зарплата'); }}
                  className={`py-2 text-xs font-medium rounded-lg transition-all ${type === 'income' ? 'bg-emerald-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  Доход
                </button>
              </div>

              {/* Сумма */}
              <div className="relative">
                <DollarSign className="absolute left-3 top-3.5 w-4 h-4 text-slate-500" />
                <input
                  type="number"
                  placeholder="Сумма в ₽"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full pl-9 bg-slate-950 border border-slate-800 rounded-xl py-3 text-sm text-white focus:outline-none focus:border-emerald-500 transition"
                />
              </div>

              {/* Категория */}
              <div className="relative">
                <Tag className="absolute left-3 top-3.5 w-4 h-4 text-slate-500" />
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full pl-9 bg-slate-950 border border-slate-800 rounded-xl py-3 text-sm text-white focus:outline-none focus:border-emerald-500 transition appearance-none cursor-pointer"
                >
                  {type === 'expense' ? (
                    <>
                      <option value="Еда">Еда & Продукты</option>
                      <option value="Транспорт">Транспорт & Такси</option>
                      <option value="Жилье">Жилье & ЖКХ</option>
                      <option value="Развлечения">Развлечения & Досуг</option>
                      <option value="Прочее">Прочее</option>
                    </>
                  ) : (
                    <>
                      <option value="Зарплата">Зарплата</option>
                      <option value="Фриланс">Фриланс & Бизнес</option>
                      <option value="Инвестиции">Инвестиции</option>
                      <option value="Подарок">Подарки</option>
                    </>
                  )}
                </select>
              </div>

              {/* Заметка */}
              <div className="relative">
                <FileText className="absolute left-3 top-3.5 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  placeholder="Комментарий (необязательно)"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="w-full pl-9 bg-slate-950 border border-slate-800 rounded-xl py-3 text-sm text-white focus:outline-none focus:border-emerald-500 transition"
                />
              </div>

              <button
                type="submit"
                className={`w-full py-3.5 px-4 rounded-xl font-bold text-slate-950 text-sm flex items-center justify-center gap-2 transition-all shadow-lg ${type === 'expense' ? 'bg-rose-400 hover:bg-rose-300' : 'bg-emerald-400 hover:bg-emerald-300'}`}
              >
                <PlusCircle className="w-4 h-4" />
                <span>Добавить запись</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;