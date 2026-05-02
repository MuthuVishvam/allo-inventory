import { prisma } from "../prismaClient.js"

export const expireReservations = async () => {
  const now = new Date()

  // find expired pending reservations
  const expired = await prisma.reservation.findMany({
    where: {
      status: "PENDING",
      expiresAt: {
        lt: now
      }
    }
  })

  for (const r of expired) {
    // mark expired
    await prisma.reservation.update({
      where: { id: r.id },
      data: { status: "RELEASED" }
    })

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
  }

  return expired.length
}