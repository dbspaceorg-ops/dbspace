# @dbspacelibrary/js

Official JavaScript / TypeScript client for **DBSpace** PostgreSQL databases.

Connect in seconds from Next.js, Node.js, Express, and other server runtimes.

> **Version:** `0.1.1`  
> Server-side only — never expose your connection string in the browser.

---

## Install

```bash
npm install @dbspacelibrary/js
```

```bash
pnpm add @dbspacelibrary/js
```

```bash
yarn add @dbspacelibrary/js
```

---

## Quick start

### 1) Add your connection string

In `.env` / `.env.local` (from your DBSpace project → **Connect**):

```bash
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE?sslmode=require"
```

### 2) Create a client

```ts
import { createClient } from '@dbspacelibrary/js';

export const db = createClient({
  connectionString: process.env.DATABASE_URL!,
});
```

### 3) Query

```ts
// Simple query
const result = await db.query('SELECT * FROM users LIMIT 10');
console.log(result.rows);

// Safe parameterized query (recommended)
const { sql } = db;
const userId = 1;
const users = await sql`SELECT * FROM users WHERE id = ${userId}`;
```

---

## Next.js (App Router)

### `lib/db.ts`

```ts
import { createClient } from '@dbspacelibrary/js';

export const db = createClient({
  connectionString: process.env.DATABASE_URL!,
});
```

### Server Component

```tsx
// app/users/page.tsx
import { db } from '@/lib/db';

export default async function UsersPage() {
  const { rows } = await db.query('SELECT id, name FROM users LIMIT 20');

  return (
    <ul>
      {rows.map((user: { id: string; name: string }) => (
        <li key={user.id}>{user.name}</li>
      ))}
    </ul>
  );
}
```

### Server Action

```ts
// app/actions/users.ts
'use server';

import { db } from '@/lib/db';

export async function getUsers() {
  const { rows } = await db.query('SELECT * FROM users LIMIT 20');
  return rows;
}

export async function createUser(name: string, email: string) {
  const { sql } = db;
  const [user] = await sql`
    INSERT INTO users (name, email)
    VALUES (${name}, ${email})
    RETURNING *
  `;
  return user;
}
```

### API Route

```ts
// app/api/users/route.ts
import { NextResponse } from 'next/server';
import { createClient } from '@dbspacelibrary/js';

const db = createClient({
  connectionString: process.env.DATABASE_URL!,
});

export async function GET() {
  try {
    const { rows } = await db.query('SELECT * FROM users LIMIT 20');
    return NextResponse.json(rows);
  } catch {
    return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 });
  }
}
```

---

## Express / Node.js

```ts
import express from 'express';
import { createClient } from '@dbspacelibrary/js';

const app = express();
const db = createClient({
  connectionString: process.env.DATABASE_URL!,
});

app.use(express.json());

app.get('/api/users', async (_req, res) => {
  const { rows } = await db.query('SELECT * FROM users LIMIT 20');
  res.json(rows);
});

app.listen(3000);
```

---

## API

### `createClient(config)`

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `connectionString` | `string` | required | Postgres URI from DBSpace |
| `maxConnections` | `number` | `10` | Pool size |
| `idleTimeout` | `number` | `30` | Idle timeout (seconds) |
| `connectionTimeout` | `number` | `10` | Connect timeout (seconds) |
| `ssl` | `boolean` | `true` | Use SSL (`require`) |

### Client methods

| Method | Description |
|--------|-------------|
| `db.query(sql, options?)` | Run SQL, returns `{ rows, count, command }` |
| `db.sql\`...\`` | Tagged template queries (auto-parameterized) |
| `db.isConnected()` | Health check → `boolean` |
| `db.close()` | Close pool |
| `db.stats()` | Basic pool stats |

---

## Error handling

```ts
import {
  createClient,
  DBSpaceError,
} from '@dbspacelibrary/js';

try {
  const db = createClient({ connectionString: process.env.DATABASE_URL! });
  await db.query('SELECT 1');
} catch (error) {
  if (error instanceof DBSpaceError) {
    console.error(error.message, error.code);
  } else {
    throw error;
  }
}
```

---

## Direct connection (without this package)

You can also use the raw URI with Prisma, Drizzle, `psql`, or `pg`.

```bash
# Prisma
DATABASE_URL="postgresql://..."

# psql
psql "$DATABASE_URL"
```

Get the URI from your DBSpace dashboard → project → **Connect** → **Direct string**.

---

## Requirements

- Node.js **18+**
- A DBSpace project connection string
- Server runtime only (Next.js server, API routes, Node, workers)

---

## License

MIT
