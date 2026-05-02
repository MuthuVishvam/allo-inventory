import express from "express"
import { prisma } from "../prismaClient.js"

export const reservationRouter = express.Router()

reservationRouter.post("/", async (req, res) => {
  try {
    const { productId, warehouseId, quantity } = req.body

    // validate input
    if (!productId || !warehouseId || !quantity) {
      return res.status(400).json({ error: "Missing fields" })
    }

    // 1. Get inventory safely
    const inventory = await prisma.inventory.findFirst({
      where: {
        productId,
        warehouseId
      }
    })

    if (!inventory) {
      return res.status(404).json({ error: "Inventory not found" })
    }

    // 2. Check available stock
    const available = inventory.totalStock - inventory.reservedStock

    if (available < quantity) {
      return res.status(400).json({
        error: "Not enough stock available"
      })
    }

    // 3. Create reservation
    const reservation = await prisma.reservation.create({
      data: {
        productId,
        warehouseId,
        quantity,
        status: "PENDING",
        expiresAt: new Date(Date.now() + 10 * 60 * 1000)
      }
    })

    // 4. Update inventory (SAFE VERSION)
    await prisma.inventory.update({
      where: {
        id: inventory.id
      },
      data: {
        reservedStock: inventory.reservedStock + quantity
      }
    })

    return res.json({
      message: "Reservation created successfully",
      reservation
    })

  } catch (error) {
    console.log("RESERVATION ERROR:", error)
    return res.status(500).json({
      error: error.message || "Reservation failed"
    })
  }
})
reservationRouter.get("/:id", async (req, res) => {
  try {
    const { id } = req.params

    const reservation = await prisma.reservation.findUnique({
      where: { id }
    })

    if (!reservation) {
      return res.status(404).json({
        error: "Reservation not found"
      })
    }

    res.json(reservation)

  } catch (error) {
    res.status(500).json({
      error: "Failed to fetch reservation"
    })
  }
})