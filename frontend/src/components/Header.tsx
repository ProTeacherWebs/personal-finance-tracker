import React from 'react';

export default function Header() {
  return (
    <header className="bg-white border-b border-slate-200 h-16 flex items-center justify-between px-6">
      <div className="text-sm text-slate-500">
        Добро пожаловать обратно!
      </div>
      <div className="flex items-center space-x-3">
        <div className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center font-bold">
          У
        </div>
        <span className="text-sm font-medium text-slate-700">Пользователь</span>
      </div>
    </header>
  );
}