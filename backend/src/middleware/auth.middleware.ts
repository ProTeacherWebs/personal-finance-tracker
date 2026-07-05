import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

// Расширяем стандартный интерфейс Request в Express, 
// чтобы TypeScript не ругался на добавление поля user
export interface AuthRequest extends Request {
  user?: {
    userId: number;
  };
}

export default function authMiddleware(req: AuthRequest, res: Response, next: NextFunction) {
  // 1. Достаем заголовок Authorization из запроса
  const authHeader = req.headers.authorization;

  // Токен обычно передается в формате: "Bearer ТОКЕН_СЮДА"
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
     res.status(401).json({ message: 'Доступ запрещен. Токен отсутствует или некорректен.' });
     return;
  }

  const token = authHeader.split(' ')[1];

  try {
    // 2. Проверяем подлинность токена с помощью нашего секретного ключа
    const secret = process.env.JWT_SECRET || 'super_secret_key_for_finance_tracker_2026';
    const decoded = jwt.verify(token, secret) as { userId: number };

    // 3. Если проверка прошла, записываем ID пользователя в объект запроса
    req.user = { userId: decoded.userId };
    
    // 4. Передаем управление следующей функции (самому маршруту бэкенда)
    next();
  } catch (error) {
     res.status(401).json({ message: 'Неверный или просроченный токен.' });
     return;
  }
}