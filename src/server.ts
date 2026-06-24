import 'dotenv/config';

const REQUIRED_ENV = ['DATABASE_URL', 'JWT_SECRET', 'JWT_REFRESH_SECRET'];
const missing = REQUIRED_ENV.filter((key) => !process.env[key]);
if (missing.length > 0) {
  console.error('❌ Не заданы переменные окружения:', missing.join(', '));
  console.error('   Скопируйте .env.example в .env (cp .env.example .env) и заполните значения.');
  process.exit(1);
}

async function main() {
  // Импортируем createApp только после проверки .env и до запуска сервера —
  // если Prisma Client не сгенерирован (`npx prisma generate`), здесь будет понятная ошибка.
  let createApp: typeof import('./app').createApp;
  try {
    ({ createApp } = await import('./app'));
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    if (message.includes('did not initialize') || message.includes('@prisma/client')) {
      console.error('❌ Prisma Client не сгенерирован.');
      console.error('   Выполните: npx prisma generate');
      console.error('   (или целиком: npm run setup — установит зависимости, накатит миграции и сиды)');
    } else {
      console.error('❌ Не удалось загрузить приложение:', message);
    }
    process.exit(1);
  }

  const app = createApp();
  const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Server listening on http://localhost:${PORT}`);
    console.log(`📚 Swagger UI:        http://localhost:${PORT}/api/docs`);
  });

  server.on('error', (err: NodeJS.ErrnoException) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`❌ Порт ${PORT} уже занят. Освободите его или смените PORT в .env.`);
    } else {
      console.error('❌ Ошибка запуска сервера:', err.message);
    }
    process.exit(1);
  });
}

main();
