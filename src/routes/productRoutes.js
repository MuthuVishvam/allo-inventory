import express from "express"
import { prisma } from "../prismaClient.js"

export const productRouter = express.Router()

// GET all products
productRouter.get("/", async (req, res) => {
  try {
    const products = await prisma.product.findMany()
    res.json(products)
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch products" })
  }
})

// POST create product
productRouter.post("/", async (req, res) => {
  try {
    const { name } = req.body

    const product = await prisma.product.create({
      data: { name }
    })

    res.json(product)
  } catch (error) {
    res.status(500).json({ error: "Failed to create product" })
  }
})