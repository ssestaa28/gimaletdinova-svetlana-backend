require('dotenv/config');
const { Client } = require('pg');

function normalizeConnectionString(connectionString) {
  const hasSslRequire = /sslmode=require/i.test(connectionString);
  const hasLibpqCompat =
    /(?:\?|&)uselibpqcompat=true(?:&|$)/i.test(connectionString);

  if (hasSslRequire && !hasLibpqCompat) {
    return `${connectionString}${connectionString.includes('?') ? '&' : '?'}uselibpqcompat=true`;
  }

  return connectionString;
}

function getClientConfig() {
  const rawConnectionString = process.env.DATABASE_URL;
  if (!rawConnectionString) {
    throw new Error('DATABASE_URL is not set');
  }

  const connectionString = normalizeConnectionString(rawConnectionString);
  return { connectionString };
}

async function ensureAuthor(client, name, bio) {
  const existing = await client.query('SELECT id FROM "Author" WHERE name = $1 LIMIT 1', [name]);
  if (existing.rowCount > 0) return existing.rows[0].id;

  const inserted = await client.query(
    'INSERT INTO "Author" (name, bio, "createdAt") VALUES ($1, $2, NOW()) RETURNING id',
    [name, bio],
  );
  return inserted.rows[0].id;
}

async function ensureGenre(client, name) {
  const existing = await client.query('SELECT id FROM "Genre" WHERE name = $1 LIMIT 1', [name]);
  if (existing.rowCount > 0) return existing.rows[0].id;

  const inserted = await client.query(
    'INSERT INTO "Genre" (name, "createdAt") VALUES ($1, NOW()) RETURNING id',
    [name],
  );
  return inserted.rows[0].id;
}

async function ensureUser(client, name, email) {
  const existing = await client.query('SELECT id FROM "User" WHERE email = $1 LIMIT 1', [email]);
  if (existing.rowCount > 0) return existing.rows[0].id;

  const inserted = await client.query(
    'INSERT INTO "User" (name, email, "createdAt") VALUES ($1, $2, NOW()) RETURNING id',
    [name, email],
  );
  return inserted.rows[0].id;
}

async function ensureDemoBook(client) {
  const existing = await client.query('SELECT id FROM "Book" WHERE title = $1 LIMIT 1', ['Мастер и Маргарита']);
  if (existing.rowCount > 0) return;

  const authorId = await ensureAuthor(client, 'М. Булгаков', 'Русский писатель и драматург');
  const genreId = await ensureGenre(client, 'Классика');

  await client.query(
    'INSERT INTO "Book" (title, description, "publishYear", "authorId", "genreId", "createdAt") VALUES ($1, $2, $3, $4, $5, NOW())',
    ['Мастер и Маргарита', 'Роман о добре и зле', 1967, authorId, genreId],
  );
}

async function seed() {
  const client = new Client(getClientConfig());

  await client.connect();
  try {
    await ensureAuthor(client, 'М. Булгаков', 'Русский писатель и драматург');
    await ensureAuthor(client, 'Ф. Достоевский', 'Русский писатель, мыслитель');
    await ensureAuthor(client, 'А. и Б. Стругацкие', 'Советские писатели-фантасты');

    await ensureGenre(client, 'Классика');
    await ensureGenre(client, 'Фантастика');
    await ensureGenre(client, 'Драма');

    await ensureUser(client, 'admgs', 'admgs@example.com');
    await ensureUser(client, 'user1', 'user1@example.com');

    await ensureDemoBook(client);

    console.log('Seed completed');
  } finally {
    await client.end();
  }
}

seed().catch((error) => {
  console.error('Seed failed:', error);
  process.exit(1);
});
