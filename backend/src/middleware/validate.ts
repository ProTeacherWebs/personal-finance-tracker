import { Request, Response, NextFunction } from 'express';
import { z, ZodError } from 'zod';

// Описываем схему проверки с корректными параметрами для Zod
// Описываем схему проверки, передавая сообщения через стандартный ключ 'message'
export const transactionSchema = z.object({
    amount: z.preprocess(
      (val) => Number(val), 
      z.number({ message: "Сумма должна быть числом" }).positive("Сумма должна быть больше 0")
    ),
    category: z.string({ message: "Категория должна быть строкой" }).min(2, "Категория слишком короткая"),
    note: z.string().optional(),
  });
// Универсальный перехватчик (Middleware) с актуальной типизацией для Zod
export const validate = (schema: z.ZodSchema<any>) => {
    return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        req.body = await schema.parseAsync(req.body);
        next();
      } catch (error) {
        if (error instanceof ZodError) {
          res.status(400).json({
            status: 'fail',
            // ИСПРАВЛЕНО: используем .issues вместо .errors и явно типизируем 'e' как z.ZodIssue
            errors: error.issues.map((e: z.ZodIssue) => ({
              field: e.path.join('.'),
              message: e.message
            }))
          });
          return;
        }
        res.status(500).json({ message: "Внутренняя ошибка валидации" });
      }
    };
  };