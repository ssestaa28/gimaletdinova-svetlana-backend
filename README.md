# Online Library

Многомодульное backend-приложение онлайн-библиотеки на NestJS.

## Технологии

- NestJS
- PostgreSQL
- Prisma
- Handlebars (SSR)
- Swagger
- GraphQL (Apollo, code-first)
- SuperTokens (Authentication as a Service)

## Сущности

- User
- Author
- Genre
- Book
- Review

## Локальный запуск

1. Установить зависимости:
`npm install`
2. Подготовить БД:
`npm run db:prepare`
3. Запустить приложение:
`npm run start:dev`

## Local Links

- Website: `http://localhost:3000`
- Login page: `http://localhost:3000/login`
- Swagger: `http://localhost:3000/api/docs`
- GraphQL Sandbox: `http://localhost:3000/graphql`

## Deploy Links

- Website: https://m3313-gimaletdinovasvetlana-backend.onrender.com
- Login page: https://m3313-gimaletdinovasvetlana-backend.onrender.com/login
- Swagger: https://m3313-gimaletdinovasvetlana-backend.onrender.com/api/docs
- GraphQL Sandbox: https://m3313-gimaletdinovasvetlana-backend.onrender.com/graphql

## ЛР7: что реализовано

- Подключён SuperTokens (Managed Core) через отдельный инфраструктурный `auth`-модуль.
- `AuthModule` сделан динамическим (`registerAsync`) и читает конфиг из env.
- Реализован глобальный `AuthGuard` + декоратор `@PublicAccess`.
- Реализован `RolesGuard` + декоратор `@Roles('user' | 'admin')`.
- Реализован middleware для редиректа неавторизованных SSR-запросов на `/login`.
- В `main.ts` настроен CORS под cookie/auth headers SuperTokens.
- В Swagger добавлена cookie-схема авторизации (`sAccessToken`) и protected-методы отмечены замками.
- Текущий пользователь прокидывается в SSR-контекст (шапка показывает профиль/роль/выход).

## Проверка ЛР7 (быстрый сценарий)

1. Открыть `http://localhost:3000/login`.
2. Зарегистрироваться (новый email) или войти (существующий email).
3. Проверить, что в шапке отображаются имя, роль, кнопки `Профиль` и `Выйти`.
4. Открыть Swagger `http://localhost:3000/api/docs` и проверить:
   - публичный `GET` даёт `200` без входа;
   - protected `POST/PATCH/DELETE` без входа дают `401`;
   - под обычным `user` часть служебных методов даёт `403`;
   - под `admin` служебные методы доступны.
5. Проверить SSR-ограничения:
   - неавторизованный доступ к служебным страницам редиректит на `/login`;
   - редактирование своего профиля доступно пользователю;
   - служебные create/edit/delete страницы по сущностям ограничены ролью `admin`.

## Lab 6 Demo Links

Local:
- SSR pages: `http://localhost:3000/books`
- REST list (with ETag/Cache-Control): `http://localhost:3000/api/books`
- Swagger (REST): `http://localhost:3000/api/docs`
- GraphQL endpoint: `http://localhost:3000/graphql`
- Upload book cover (Swagger operation): `POST /api/books/{id}/cover`

Deploy:
- SSR pages: https://m3313-gimaletdinovasvetlana-backend.onrender.com/books
- REST list (with ETag/Cache-Control): https://m3313-gimaletdinovasvetlana-backend.onrender.com/api/books
- Upload book cover endpoint: https://m3313-gimaletdinovasvetlana-backend.onrender.com/api/books/{id}/cover


##Exam
![скриншот](image.png)