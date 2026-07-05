import axios from 'axios';

// Создаем экземпляр axios с базовыми настройками бэкенда
const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Умный перехватчик: перед отправкой любого запроса на сервер
// он проверяет наличие токена в памяти и добавляет его в заголовок
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;