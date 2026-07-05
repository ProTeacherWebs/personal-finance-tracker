import { Router } from 'express';
import { setBudget, createGoal, getBudgetsAndGoals } from '../controllers/budget.controller';
import authMiddleware from '../middleware/auth.middleware';

const router = Router();

router.use(authMiddleware);

router.post('/budget', setBudget);
router.post('/goal', createGoal);
router.get('/dashboard', getBudgetsAndGoals);

export default router;