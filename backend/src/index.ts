import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

// Импортируем наши маршруты
import authRoutes from './routes/auth.routes';
import transactionRoutes from './routes/transaction.routes';
import budgetRoutes from './routes/budget.routes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Подключаем наши модули к серверу
app.use('/api/auth', authRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/management', budgetRoutes);

// Проверочный роут
app.get('/api/health', (req, res) => {
  res.json({ status: 'working', message: 'Все системы бэкенда запущены!' });
});

app.listen(PORT, () => {
  console.log(`[server]: Полный бэкенд-движок запущен на http://localhost:${PORT}`);
});