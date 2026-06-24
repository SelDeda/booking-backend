# Booking — backend (API)

[![Tests](https://img.shields.io/badge/tests-vitest-6366f1)](#тесты)
[![Coverage](https://img.shields.io/badge/coverage-%E2%89%A570%25-46b877)](#тесты)

Backend онлайн-букинга: пользователи, объекты бронирования, бронирования,
категории, отзывы, оплата, удобства, уведомления. Express + TypeScript,
3-слойная архитектура (routes → services → repositories), Prisma ORM, JWT-
авторизация, Zod-валидация, Swagger-документация.

Frontend (отдельный репозиторий): `<ссылка-на-репозиторий-booking-frontend>`

## Стек

Express 4, TypeScript 5, Prisma 5, Zod 3, JWT (jsonwebtoken), bcryptjs,
Swagger (swagger-jsdoc + swagger-ui-express), Vitest 2 + Supertest 7.

База данных: **SQLite** локально (для быстрого старта без внешней БД) —
схема совместима с **PostgreSQL 15** для продакшена (Railway). Чтобы
переключиться на Postgres: смените `provider = "sqlite"` на
`provider = "postgresql"` в `prisma/schema.prisma` и типы `Float` у полей
`price`/`totalPrice`/`amount` — на `Decimal` (отмечено комментариями в файле).

## Быстрый старт

```bash
git clone <ссылка-на-этот-репозиторий> booking-backend
cd booking-backend
npm install              # postinstall сам выполнит `prisma generate`
cp .env.example .env
npx prisma migrate dev --name init
npm run seed
npm run dev               # http://localhost:3000, Swagger: /api/docs
```

Или одной командой (install + миграции + сиды):
```bash
npm run setup
npm run dev
```

### Если сервер не стартует

- `❌ Prisma Client не сгенерирован` → выполните `npx prisma generate` (обычно
  запускается автоматически через `postinstall`, но если `npm install`
  выполнялся с `--ignore-scripts` — нужно руками).
- `❌ Порт 3000 уже занят` → смените `PORT` в `.env` или освободите порт.
- `❌ Не заданы переменные окружения` → `cp .env.example .env` и заполните значения.

Тестовые аккаунты после `npm run seed`:

| Email | Пароль | Роль |
|---|---|---|
| admin@booking.app | admin12345 | ADMIN |
| owner@booking.app | owner12345 | OWNER |
| user@booking.app  | user12345  | USER |

## Переменные окружения (.env.example)

```
DATABASE_URL="file:./dev.db"        # для PostgreSQL: postgresql://user:pass@host:5432/db
JWT_SECRET="change-me-access-secret"
JWT_REFRESH_SECRET="change-me-refresh-secret"
PORT=3000
CORS_ORIGIN="http://localhost:5173"  # = URL фронтенда
NODE_ENV=development
```

## Структура

```
booking-backend/
├── src/{routes,services,repositories,middleware,lib,schemas}
├── prisma/{schema.prisma,seed.ts}
├── tests/{unit,integration,helpers}
├── postman/                # коллекция + 2 окружения
└── .github/workflows/ci.yml
```

## API-документация

- Swagger UI: `GET /api/docs` · OpenAPI JSON: `GET /api/docs.json`
- Postman: импортируйте `postman/Booking-API.postman_collection.json` +
  окружения `Local`/`Production` из той же папки. Запрос `Auth → Login`
  сохраняет `ACCESS_TOKEN`/`REFRESH_TOKEN`/`USER_ID` автоматически.

## Тесты

```bash
npm run test            # vitest run
npm run test:coverage   # порог: 70% строк src/services/**
```

`tests/setup.ts` мокирует `src/lib/prisma` (`vi.mock`) — все 8 моделей,
методы — `vi.fn()`. Юнит-тесты: Booking/Auth/Listing/Review/Payment service.
Интеграционные (Supertest): `GET /api/listings`, `POST /api/bookings`,
`POST /api/auth/login`, `DELETE /api/users/:id`.

## CI/CD

`.github/workflows/ci.yml`: lint → test (Vitest+coverage, секреты
`DATABASE_URL_TEST`/`JWT_SECRET`/`JWT_REFRESH_SECRET`) → build (`tsc --noEmit`).

## Деплой (Railway)

1. New Project → Deploy from GitHub (этот репозиторий). Start Command: `npm run start`, `NODE_ENV=production`.
2. New Service → Database → PostgreSQL, скопировать `DATABASE_URL`.
3. В `prisma/schema.prisma` сменить `provider` на `postgresql` (+ `Float`→`Decimal`, см. выше).
4. Переменные: `DATABASE_URL`, `JWT_SECRET`, `JWT_REFRESH_SECRET`, `PORT`, `CORS_ORIGIN` (= URL фронтенда на Vercel).
5. После первого деплоя: `npx prisma migrate deploy && npm run seed`.

## Известные отступления от ТЗ

- `DELETE /api/users/:id` → `204 No Content` (а не `200` из чек-листа тестов ТЗ) — для
  единообразия со всеми DELETE-эндпоинтами этого API.
- Локально SQLite вместо PostgreSQL (см. «Стек» выше).
