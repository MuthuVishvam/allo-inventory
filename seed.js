// Load environment variables

import 'dotenv/config'

// Prisma imports
import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'

// Create adapter (Prisma 7 requirement)
const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false
  }
})

// Initialize Prisma
const prisma = new PrismaClient({ adapter })

async function main() {
  console.log("🚀 Starting seed...")

  // ✅ Test connection first
  await prisma.$connect()
  console.log("✅ Database connected")

  // 🏥 Products (Healthcare)
  const productData = [
    { name: "Paracetamol 500mg" },
    { name: "Ibuprofen 200mg" },
    { name: "Amoxicillin 250mg" },
    { name: "Vitamin D Tablets" },
    { name: "Zinc Supplements" },
    { name: "COVID Test Kit" },
    { name: "Glucose Drip" },
    { name: "Insulin Injection" },
    { name: "Blood Pressure Monitor" },
    { name: "Digital Thermometer" },
    { name: "Pulse Oximeter" },
    { name: "Hand Sanitizer 500ml" }
  ]

  await prisma.product.createMany({
    data: productData,
    skipDuplicates: true,
  })

  console.log("✅ Products inserted")

  // 🏬 Warehouses
  const warehouseData = [
    { name: "Chennai Clinic" },
    { name: "Bangalore Clinic" },
    { name: "Hyderabad Clinic" }
  ]

  await prisma.warehouse.createMany({
    data: warehouseData,
    skipDuplicates: true,
  })

  console.log("✅ Warehouses inserted")

  // 📦 Fetch data for relations
  const products = await prisma.product.findMany()
  const warehouses = await prisma.warehouse.findMany()

  // 📦 Inventory creation
  const inventoryData = []

  for (let product of products) {
    for (let i = 0; i < 2; i++) {
      const warehouse =
        warehouses[Math.floor(Math.random() * warehouses.length)]

      inventoryData.push({
        productId: product.id,
        warehouseId: warehouse.id,
        totalStock: Math.floor(Math.random() * 200) + 50,
        reservedStock: Math.floor(Math.random() * 20),
      })
    }
  }

  // Remove duplicates (important)
  const uniqueInventory = Array.from(
    new Map(
      inventoryData.map((item) => [
        item.productId + item.warehouseId,
        item,
      ])
    ).values()
  )

  await prisma.inventory.createMany({
    data: uniqueInventory,
    skipDuplicates: true,
  })

  console.log("✅ Inventory inserted")

  console.log("🎉 Seeding completed successfully!")
}

main()
  .catch((e) => {
    console.error("❌ Error:", e)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })