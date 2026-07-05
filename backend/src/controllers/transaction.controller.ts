import { Response } from 'express';
import { type AuthRequest } from '../middleware/auth.middleware';
import prisma from '../prisma';

// 1. ДОБАВИТЬ ДОХОД
export const addIncome = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { amount, category, source, note } = req.body;
    const userId = req.user?.userId;

    if (!userId) {
      res.status(401).json({ message: 'Не авторизован' });
      return;
    }

    const income = await prisma.income.create({
      data: {
        amount: parseFloat(amount),
        category,
        source,
        note,
        userId
      }
    });

    res.status(201).json(income);
  } catch (error) {
    res.status(500).json({ message: 'Ошибка при добавлении дохода' });
  }
};

// 2. ДОБАВИТЬ РАСХОД
export const addExpense = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { amount, category, note } = req.body;
    const userId = req.user?.userId;

    if (!userId) {
      res.status(401).json({ message: 'Не авторизован' });
      return;
    }

    const expense = await prisma.expense.create({
      data: {
        amount: parseFloat(amount),
        category,
        note,
        userId
      }
    });

    res.status(201).json(expense);
  } catch (error) {
    res.status(500).json({ message: 'Ошибка при добавлении расхода' });
  }
};

// 3. ПОЛУЧИТЬ ВСЮ ИСТОРИЮ (ДОХОДЫ И РАСХОДЫ)
export const getTransactions = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      res.status(401).json({ message: 'Не авторизован' });
      return;
    }

    // Параллельно забираем из базы доходы и расходы текущего пользователя
    const [incomes, expenses] = await Promise.all([
      prisma.income.findMany({ where: { userId }, orderBy: { date: 'desc' } }),
      prisma.expense.findMany({ where: { userId }, orderBy: { date: 'desc' } })
    ]);

    res.json({ incomes, expenses });
  } catch (error) {
    res.status(500).json({ message: 'Ошибка при получении транзакций' });
  }
};