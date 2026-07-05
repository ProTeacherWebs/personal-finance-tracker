import { PrismaClient } from '@prisma/client';

// Создаем единственный глобальный экземпляр клиента для работы с БД
const prisma = new PrismaClient();

export default prisma;