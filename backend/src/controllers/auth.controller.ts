import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import prisma from '../prisma';

const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_key_for_finance_tracker_2026';

// 1. РЕГИСТРАЦИЯ
export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      res.status(400).json({ message: 'Все поля (имя, email, пароль) обязательны' });
      return;
    }

    // Проверяем, нет ли уже пользователя с таким email
    const candidate = await prisma.user.findUnique({ where: { email } });
    if (candidate) {
      res.status(400).json({ message: 'Пользователь с таким email уже существует' });
      return;
    }

    // Хэшируем (шифруем) пароль
    const hashedPassword = await bcrypt.hash(password, 10);

    // Создаем пользователя в БД
    const newUser = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name)}` // автоматическая аватарка
      }
    });

    // Генерируем токен, чтобы пользователь сразу вошел после регистрации
    const token = jwt.sign({ userId: newUser.id }, JWT_SECRET, { expiresIn: '24h' });

    res.status(201).json({
      token,
      user: { id: newUser.id, name: newUser.name, email: newUser.email, avatar: newUser.avatar }
    });
  } catch (error) {
    res.status(500).json({ message: 'Ошибка при регистрации пользователя' });
    console.error(error);
  }
};

// 2. ВХОД (ЛОГИН)
export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ message: 'Email и пароль обязательны' });
      return;
    }

    // Ищем пользователя по email
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      res.status(400).json({ message: 'Неверный email или пароль' });
      return;
    }

    // Проверяем правильность пароля
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      res.status(400).json({ message: 'Неверный email или пароль' });
      return;
    }

    // Выдаем новый токен на 24 часа
    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '24h' });

    res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email, avatar: user.avatar }
    });
  } catch (error) {
    res.status(500).json({ message: 'Ошибка при входе в систему' });
  }
};