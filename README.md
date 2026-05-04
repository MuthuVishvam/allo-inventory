# Allo Health Inventory Reservation System

Inventory reservation dashboard for multi-warehouse healthcare retail. Stock is reserved for 10 minutes during checkout, then either confirmed as sold or released back to availability.

## Tech Stack

- Next.js App Router with TypeScript
- Prisma ORM with hosted PostgreSQL
- Zod validation shared by API and forms
- Tailwind CSS with shadcn-style components and Sonner toasts
- Vercel Cron for expiry cleanup

## Run Locally

1. Install dependencies:

```bash
npm install
```

2. Create `.env` from `.env.example`:

```bash
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE?sslmode=require"
CRON_SECRET="replace-with-a-long-random-secret"
```

Use a hosted PostgreSQL database such as Supabase or Neon.

3. Run migrations and seed data:

```bash
npx prisma migrate dev
npm run db:seed
```

4. Start the app:

```bash
npm run dev
```

Open the local Next.js URL printed by the dev server.

## Concurrency

`POST /api/reservations` is protected with a Prisma transaction and PostgreSQL row locking:

```sql
SELECT id, "totalStock", "reservedStock"
FROM "Inventory"
WHERE "productId" = $1 AND "warehouseId" = $2
FOR UPDATE
```

`FOR UPDATE` locks the matching inventory row until the transaction commits. If two customers try to reserve the last unit at the same time, the second request waits for the first transaction to finish, then re-checks `totalStock - reservedStock`. That gives exactly one successful reservation and one `409` when only one unit remains.

## Expiry

Expiry uses two layers:

- Vercel Cron calls `GET /api/cron/expire-reservations` every minute. It finds expired `PENDING` reservations and releases them in transactions.
- Lazy cleanup runs on `GET /api/reservations/:id`. If a pending reservation is already expired, the API releases stock immediately and returns `410`.

There is no `setInterval` server job, so the deployment model works on Vercel.

## Idempotency

Create and confirm endpoints accept an `Idempotency-Key` header. The API takes a PostgreSQL advisory transaction lock for that key, checks the `IdempotencyKey` table, and returns the cached `responseBody` and `statusCode` on retries. If the key is new, the endpoint completes the operation and stores the response before committing.

## API Summary

- `GET /api/products`
- `GET /api/warehouses`
- `POST /api/reservations`
- `GET /api/reservations/:id`
- `POST /api/reservations/:id/confirm`
- `POST /api/reservations/:id/release`
- `GET /api/cron/expire-reservations`

## Deployment

Set `DATABASE_URL` and `CRON_SECRET` in Vercel. The included `vercel.json` registers:

```json
{ "crons": [{ "path": "/api/cron/expire-reservations", "schedule": "* * * * *" }] }
```

Run Prisma migrations against the hosted database during setup.

## Trade-offs

With more time, I would add Redis for cross-service retry coordination, authentication and role-based access, automated concurrency tests, end-to-end Playwright coverage for checkout states, audit logs for stock movements, and a richer admin view for warehouse operators.
