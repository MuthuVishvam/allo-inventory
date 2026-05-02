import express from "express"
import { prisma } from "../prismaClient.js"

export const inventoryRouter = express.Router()

// GET inventory with product + warehouse
inventoryRouter.get("/", async (req, res) => {
  try {
    const data = await prisma.inventory.findMany({
      include: {
        product: true,
        warehouse: true
      }
    })

    res.json(data)
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch inventory" })
  }
})