import type { Prisma, ReservationStatus } from "@prisma/client";

type Tx = Prisma.TransactionClient;

export type ApiResult = {
  statusCode: number;
  body: Record<string, unknown>;
};

type LockedReservation = {
  id: string;
  productId: string;
  warehouseId: string;
  quantity: number;
  status: ReservationStatus;
  expiresAt: Date;
  createdAt: Date;
};

export async function withIdempotency(
  tx: Tx,
  key: string | null,
  handler: () => Promise<ApiResult>,
) {
  if (!key) {
    return handler();
  }

  await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${key}))`;

  const cached = await tx.idempotencyKey.findUnique({ where: { key } });
  if (cached) {
    return {
      statusCode: cached.statusCode,
      body: cached.responseBody as Record<string, unknown>,
    };
  }

  const result = await handler();
  await tx.idempotencyKey.create({
    data: {
      key,
      statusCode: result.statusCode,
      responseBody: result.body as unknown as Prisma.InputJsonValue,
    },
  });

  return result;
}

export async function getReservationDetails(tx: Tx, id: string) {
  return tx.reservation.findUnique({
    where: { id },
    include: {
      product: true,
      warehouse: true,
    },
  });
}

export async function lockReservation(tx: Tx, id: string) {
  const rows = await tx.$queryRaw<LockedReservation[]>`
    SELECT id, "productId", "warehouseId", quantity, status, "expiresAt", "createdAt"
    FROM "Reservation"
    WHERE id = ${id}
    FOR UPDATE
  `;

  return rows[0] ?? null;
}

export async function releaseLockedReservation(tx: Tx, reservation: LockedReservation) {
  await tx.inventory.update({
    where: {
      productId_warehouseId: {
        productId: reservation.productId,
        warehouseId: reservation.warehouseId,
      },
    },
    data: {
      reservedStock: {
        decrement: reservation.quantity,
      },
    },
  });

  return tx.reservation.update({
    where: { id: reservation.id },
    data: { status: "RELEASED" },
    include: {
      product: true,
      warehouse: true,
    },
  });
}

export function serializeReservation<T extends { expiresAt: Date; createdAt: Date }>(
  reservation: T,
) {
  return {
    ...reservation,
    expiresAt: reservation.expiresAt.toISOString(),
    createdAt: reservation.createdAt.toISOString(),
  };
}
