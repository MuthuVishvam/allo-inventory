import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { getDatabaseConfig } from "../lib/database-url";

const prisma = new PrismaClient({
  adapter: new PrismaPg(new Pool(getDatabaseConfig())),
});

const products = [
  {
    name: "Paracetamol 500mg",
    sku: "ALLO-PARA-500",
    imageUrl:
      "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=900&q=80",
    stock: [120, 8, 0],
  },
  {
    name: "Ibuprofen 400mg",
    sku: "ALLO-IBU-400",
    imageUrl:
      "https://images.unsplash.com/photo-1550572017-edd951b55104?auto=format&fit=crop&w=900&q=80",
    stock: [42, 16, 6],
  },
  {
    name: "Amoxicillin 250mg",
    sku: "ALLO-AMOX-250",
    imageUrl:
      "https://images.unsplash.com/photo-1471864190281-a93a3070b6de?auto=format&fit=crop&w=900&q=80",
    stock: [30, 0, 14],
  },
  {
    name: "Metformin 500mg",
    sku: "ALLO-METF-500",
    imageUrl:
      "https://images.unsplash.com/photo-1576671081837-49000212a370?auto=format&fit=crop&w=900&q=80",
    stock: [9, 80, 22],
  },
];

const warehouses = [
  { name: "Mumbai Hub", location: "Mumbai, Maharashtra" },
  { name: "Delhi Central", location: "New Delhi, Delhi" },
  { name: "Bangalore South", location: "Bengaluru, Karnataka" },
];

async function main() {
  await prisma.idempotencyKey.deleteMany();
  await prisma.reservation.deleteMany();
  await prisma.inventory.deleteMany();
  await prisma.product.deleteMany();
  await prisma.warehouse.deleteMany();

  const createdWarehouses = await Promise.all(
    warehouses.map((warehouse) => prisma.warehouse.create({ data: warehouse })),
  );

  for (const product of products) {
    const createdProduct = await prisma.product.create({
      data: {
        name: product.name,
        sku: product.sku,
        imageUrl: product.imageUrl,
      },
    });

    await Promise.all(
      createdWarehouses.map((warehouse, index) =>
        prisma.inventory.create({
          data: {
            productId: createdProduct.id,
            warehouseId: warehouse.id,
            totalStock: product.stock[index],
            reservedStock: 0,
          },
        }),
      ),
    );
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
