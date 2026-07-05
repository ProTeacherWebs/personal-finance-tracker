import { Response } from 'express';
import { type AuthRequest } from '../middleware/auth.middleware';
import prisma from '../prisma';

// 1. УСТАНОВИТЬ ЛИМИТ БЮДЖЕТА
export const setBudget = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { category, limit } = req.body;
    const userId = req.user?.userId;

    if (!userId) {
      res.status(401).json({ message: 'Не авторизован' });
      return;
    }

    // Если бюджет на эту категорию уже есть — обновляем, если нет — создаем новый
    const existingBudget = await prisma.budget.findFirst({
      where: { userId, category }
    });

    if (existingBudget) {
      const updated = await prisma.budget.update({
        where: { id: existingBudget.id },
        data: { limit: parseFloat(limit) }
      });
      res.json(updated);
      return;
    }

    const newBudget = await prisma.budget.create({
      data: { category, limit: parseFloat(limit), userId }
    });
    res.status(201).json(newBudget);
  } catch (error) {
    res.status(500).json({ message: 'Ошибка при настройке бюджета' });
  }
};

// 2. СОЗДАТЬ ФИНАНСОВУЮ ЦЕЛЬ
export const createGoal = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title, targetAmount, deadline } = req.body;
    const userId = req.user?.userId;

    if (!userId) {
      res.status(401).json({ message: 'Не авторизован' });
      return;
    }

    const goal = await prisma.goal.create({
      data: {
        title,
        targetAmount: parseFloat(targetAmount),
        deadline: deadline ? new Date(deadline) : null,
        userId
      }
    });

    res.status(201).json(goal);
  } catch (error) {
    res.status(500).json({ message: 'Ошибка при создании цели' });
  }
};

// 3. ПОЛУЧИТЬ БЮДЖЕТЫ И ЦЕЛИ ПОЛЬЗОВАТЕЛЯ
export const getBudgetsAndGoals = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      res.status(401).json({ message: 'Не авторизован' });
      return;
    }

    const [budgets, goals] = await Promise.all([
      prisma.budget.findMany({ where: { userId } }),
      prisma.goal.findMany({ where: { userId } })
    ]);

    res.json({ budgets, goals });
  } catch (error) {
    res.status(500).json({ message: 'Ошибка при получении данных лимитов и целей' });
  }
};