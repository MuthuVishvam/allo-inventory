import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { lockReservation, releaseLockedReservation } from "@/lib/reservations";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  const expected = `Bearer ${process.env.CRON_SECRET}`;

  if (!process.env.CRON_SECRET || authHeader !== expected) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const expired = await prisma.reservation.findMany({
    where: {
      status: "PENDING",
      expiresAt: { lt: new Date() },
    },
    select: { id: true },
    orderBy: { expiresAt: "asc" },
  });

  let releasedCount = 0;

  for (const { id } of expired) {
    await prisma.$transaction(async (tx) => {
      const reservation = await lockReservation(tx, id);
      if (!reservation || reservation.status !== "PENDING") {
        return;
      }

      await releaseLockedReservation(tx, reservation);
      releasedCount += 1;
    });
  }

  return NextResponse.json({ releasedCount });
}
