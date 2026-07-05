import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface ProtectedRouteProps {
  children: React.JSX.Element;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { token, loading } = useAuth();

  // Если приложение ещё проверяет localStorage, показываем индикатор загрузки
  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#0f172a', color: '#fff' }}>
        <p>Загрузка сессии...</p>
      </div>
    );
  }

  // Если токена нет — отправляем пользователя на страницу входа
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // Если всё хорошо — рендерим закрытую страницу
  return children;
};

export default ProtectedRoute;