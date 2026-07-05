import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, History, LogOut, Wallet } from 'lucide-react';

const Layout: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Стили для активных/неактивных ссылок в меню
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
      isActive
        ? 'bg-emerald-500 text-slate-950 font-semibold shadow-lg shadow-emerald-500/20'
        : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
    }`;

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100 font-sans">
      {/* БОКОВОЕ МЕНЮ (SIDEBAR) */}
      <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between p-4 sticky top-0 h-screen">
        <div className="flex flex-col gap-8">
          {/* Логотип */}
          <div className="flex items-center gap-2 px-2 text-emerald-400 font-bold text-xl">
            <Wallet className="w-6 h-6" />
            <span>FinanceFlow</span>
          </div>

          {/* Навигация */}
          <nav className="flex flex-col gap-1.5">
            <NavLink to="/dashboard" className={linkClass}>
              <LayoutDashboard className="w-5 h-5" />
              <span>Главная</span>
            </NavLink>

            <NavLink to="/transactions" className={linkClass}>
              <History className="w-5 h-5" />
              <span>История</span>
            </NavLink>
          </nav>
        </div>

        {/* Профиль пользователя и кнопка Выхода */}
        <div className="flex flex-col gap-4 border-t border-slate-800 pt-4">
          <div className="flex items-center gap-3 px-2">
            <img
              src={user?.avatar || 'https://api.dicebear.com/7.x/avataaars/svg'}
              alt="Avatar"
              className="w-10 h-10 rounded-full bg-slate-800 border border-slate-700"
            />
            <div className="flex flex-col truncate">
              <span className="text-sm font-medium text-slate-200 truncate">{user?.name}</span>
              <span className="text-xs text-slate-500 truncate">{user?.email}</span>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-rose-400 hover:bg-rose-500/10 transition-all duration-200 w-full text-left"
          >
            <LogOut className="w-5 h-5" />
            <span>Выйти</span>
          </button>
        </div>
      </aside>

      {/* ОСНОВНОЙ КОНТЕНТ СТРАНИЦЫ */}
      <main className="flex-1 p-8 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;