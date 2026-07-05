
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Wallet, 
  Target, 
  User 
} from 'lucide-react';

export default function Sidebar() {
  const location = useLocation();

  const menuItems = [
    { path: '/dashboard', name: 'Главная', icon: LayoutDashboard },
    { path: '/incomes', name: 'Доходы', icon: ArrowUpRight },
    { path: '/expenses', name: 'Расходы', icon: ArrowDownLeft },
    { path: '/budgets', name: 'Бюджеты', icon: Wallet },
    { path: '/goals', name: 'Цели', icon: Target },
    { path: '/profile', name: 'Профиль', icon: User },
  ];

  return (
    <aside className="w-64 bg-slate-900 text-white min-h-screen p-4 flex flex-col">
      <div className="text-xl font-bold mb-8 px-2 tracking-wider text-emerald-400">
        FINANCE TRACKER
      </div>
      <nav className="flex-1 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-colors ${
                isActive 
                  ? 'bg-emerald-600 text-white' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}