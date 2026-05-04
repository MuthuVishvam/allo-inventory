import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  lockReservation,
  releaseLockedReservation,
  serializeReservation,
  withIdempotency,
  type ApiResult,
} from "@/lib/reservations";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Context = {
  params: { id: string };
};

export async function POST(request: Request, context: Context) {
  const { id } = context.params;
  const idempotencyKey = request.headers.get("Idempotency-Key");
  const now = new Date();

  const result = await prisma.$transaction(async (tx): Promise<ApiResult> => {
    return withIdempotency(tx, idempotencyKey, async () => {
      const reservation = await lockReservation(tx, id);

      if (!reservation) {
        return { statusCode: 404, body: { error: "Reservation not found" } };
      }

      if (reservation.status !== "PENDING") {
        return {
          statusCode: 400,
          body: { error: `Reservation is already ${reservation.status.toLowerCase()}` },
        };
      }

      if (reservation.expiresAt < now) {
        const released = await releaseLockedReservation(tx, reservation);
        return {
          statusCode: 410,
          body: {
            error: "Reservation expired",
            reservation: serializeReservation(released),
          },
        };
      }

      await tx.inventory.update({
        where: {
          productId_warehouseId: {
            productId: reservation.productId,
            warehouseId: reservation.warehouseId,
          },
        },
        data: {
          totalStock: { decrement: reservation.quantity },
          reservedStock: { decrement: reservation.quantity },
        },
      });

      const confirmed = await tx.reservation.update({
        where: { id },
        data: { status: "CONFIRMED" },
        include: {
          product: true,
          warehouse: true,
        },
      });

      return {
        statusCode: 200,
        body: { reservation: serializeReservation(confirmed) },
      };
    });
  });

  return NextResponse.json(result.body, { status: result.statusCode });
}
