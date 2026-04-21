# Online Library

Многомодульное backend-приложение онлайн-библиотеки на NestJS.

## Технологии

- NestJS
- PostgreSQL
- Prisma
- Handlebars
- Swagger
- GraphQL (Apollo, code-first)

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
- Swagger: `http://localhost:3000/api/docs`
- GraphQL Sandbox: `http://localhost:3000/graphql`

## Deploy Links

Website: https://m3313-gimaletdinovasvetlana-backend.onrender.com  
Swagger: https://m3313-gimaletdinovasvetlana-backend.onrender.com/api/docs  
GraphQL Sandbox: https://m3313-gimaletdinovasvetlana-backend.onrender.com/graphql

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
