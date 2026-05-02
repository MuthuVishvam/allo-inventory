import express from "express"
import { prisma } from "../prismaClient.js"

export const reservationActionRouter = express.Router()

// ✅ CONFIRM reservation
reservationActionRouter.post("/confirm/:id", async (req, res) => {
  try {
    const { id } = req.params

    const reservation = await prisma.reservation.findUnique({
      where: { id }
    })

    if (!reservation) {
      return res.status(404).json({ error: "Reservation not found" })
    }

    if (reservation.status !== "PENDING") {
      return res.status(400).json({ error: "Already processed" })
    }

    // mark as confirmed
    const updated = await prisma.reservation.update({
      where: { id },
      data: {
        status: "CONFIRMED"
      }
    })

    res.json({
      message: "Reservation confirmed",
      reservation: updated
    })

  } catch (error) {
    console.log(error)
    res.status(500).json({ error: "Confirm failed" })
  }
})
reservationActionRouter.post("/cancel/:id", async (req, res) => {
  try {
    const { id } = req.params

    const reservation = await prisma.reservation.findUnique({
      where: { id }
    })

    if (!reservation) {
      return res.status(404).json({ error: "Reservation not found" })
    }

    if (reservation.status !== "PENDING") {
      return res.status(400).json({ error: "Cannot cancel" })
    }

    // release stock
    await prisma.inventory.updateMany({
      where: {
        productId: reservation.productId,
        warehouseId: reservation.warehouseId
      },
      data: {
        reservedStock: {
          decrement: reservation.quantity
        }
      }
    })

    // update reservation
    const updated = await prisma.reservation.update({
      where: { id },
      data: {
        status: "RELEASED"
      }
    })

    res.json({
      message: "Reservation cancelled",
      reservation: updated
    })

  } catch (error) {
    console.log(error)
    res.status(500).json({ error: "Cancel failed" })
  }
})