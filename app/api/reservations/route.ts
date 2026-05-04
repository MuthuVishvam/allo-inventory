import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createReservationSchema } from "@/lib/schemas";
import {
  serializeReservation,
  withIdempotency,
  type ApiResult,
} from "@/lib/reservations";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type LockedInventory = {
  id: string;
  totalStock: number;
  reservedStock: number;
};

export async function POST(request: Request) {
  const parsed = createReservationSchema.safeParse(await request.json().catch(() => null));

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid reservation request" }, { status: 400 });
  }

  const idempotencyKey = request.headers.get("Idempotency-Key");
  const { productId, warehouseId, quantity } = parsed.data;

  const result = await prisma.$transaction(async (tx): Promise<ApiResult> => {
    return withIdempotency(tx, idempotencyKey, async () => {
      const rows = await tx.$queryRaw<LockedInventory[]>`
        SELECT id, "totalStock", "reservedStock"
        FROM "Inventory"
        WHERE "productId" = ${productId} AND "warehouseId" = ${warehouseId}
        FOR UPDATE
      `;

      const inventory = rows[0];
      if (!inventory) {
        return { statusCode: 404, body: { error: "Inventory row not found" } };
      }

      const available = inventory.totalStock - inventory.reservedStock;
      if (available < quantity) {
        return {
          statusCode: 409,
          body: { error: `Only ${available} unit(s) available` },
        };
      }

      await tx.inventory.update({
        where: { id: inventory.id },
        data: { reservedStock: { increment: quantity } },
      });

      const reservation = await tx.reservation.create({
        data: {
          productId,
          warehouseId,
          quantity,
          expiresAt: new Date(Date.now() + 10 * 60 * 1000),
        },
        include: {
          product: true,
          warehouse: true,
        },
      });

      return {
        statusCode: 201,
        body: { reservation: serializeReservation(reservation) },
      };
    });
  });

  return NextResponse.json(result.body, { status: result.statusCode });
}
