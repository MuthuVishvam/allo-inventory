import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  getReservationDetails,
  lockReservation,
  releaseLockedReservation,
  serializeReservation,
} from "@/lib/reservations";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Context = {
  params: { id: string };
};

export async function GET(_request: Request, context: Context) {
  const { id } = context.params;
  const now = new Date();

  const result = await prisma.$transaction(async (tx) => {
    const reservation = await lockReservation(tx, id);

    if (!reservation) {
      return { statusCode: 404, body: { error: "Reservation not found" } };
    }

    if (reservation.status === "PENDING" && reservation.expiresAt < now) {
      const released = await releaseLockedReservation(tx, reservation);
      return {
        statusCode: 410,
        body: {
          error: "Reservation expired",
          reservation: serializeReservation(released),
        },
      };
    }

    const details = await getReservationDetails(tx, id);
    return {
      statusCode: 200,
      body: serializeReservation(details!),
    };
  });

  return NextResponse.json(result.body, { status: result.statusCode });
}
