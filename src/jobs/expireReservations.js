import { prisma } from "../prismaClient.js"

export async function expireReservations() {
  const now = new Date()

  const expired = await prisma.reservation.findMany({
    where: {
      status: "PENDING",
      expiresAt: {
        lt: now
      }
    }
  })

  for (const r of expired) {
    // release stock
    await prisma.inventory.updateMany({
      where: {
        productId: r.productId,
        warehouseId: r.warehouseId
      },
      data: {
        reservedStock: {
          decrement: r.quantity
        }
      }
    })

    // mark reservation as released
    await prisma.reservation.update({
      where: { id: r.id },
      data: { status: "RELEASED" }
    })
  }

  console.log(`Expired ${expired.length} reservations`)
}