import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  lockReservation,
  releaseLockedReservation,
  serializeReservation,
} from "@/lib/reservations";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Context = {
  params: { id: string };
};

export async function POST(_request: Request, context: Context) {
  const { id } = context.params;

  const result = await prisma.$transaction(async (tx) => {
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

    const released = await releaseLockedReservation(tx, reservation);

    return {
      statusCode: 200,
      body: { reservation: serializeReservation(released) },
    };
  });

  return NextResponse.json(result.body, { status: result.statusCode });
}
