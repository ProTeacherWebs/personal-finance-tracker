import { Router } from 'express';
import { addIncome, addExpense, getTransactions } from '../controllers/transaction.controller'; // Без 's'
import authenticateToken from '../middleware/auth.middleware'; // Без фигурных скобок
import { validate, transactionSchema } from '../middleware/validate';

const router = Router();

// Все роуты защищены авторизацией
router.use(authenticateToken);

// ИСПРАВЛЕНО: Добавляем validate(transactionSchema) перед вызовом контроллеров
router.post('/income', validate(transactionSchema), addIncome);
router.post('/expense', validate(transactionSchema), addExpense);

router.get('/history', getTransactions);

export default router;