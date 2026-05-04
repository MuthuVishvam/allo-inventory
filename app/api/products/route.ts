import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getProductImage } from "@/lib/product-images";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const products = await prisma.product.findMany({
      orderBy: { name: "asc" },
      include: {
        inventory: {
          include: { warehouse: true },
          orderBy: { warehouse: { name: "asc" } },
        },
      },
    });

    return NextResponse.json(
      products.map((product) => ({
        id: product.id,
        name: product.name,
        sku: product.sku,
        imageUrl: getProductImage(product.name, product.imageUrl),
        inventory: product.inventory.map((item) => ({
          id: item.id,
          warehouseId: item.warehouseId,
          warehouseName: item.warehouse.name,
          warehouseLocation: item.warehouse.location,
          totalStock: item.totalStock,
          reservedStock: item.reservedStock,
          availableStock: item.totalStock - item.reservedStock,
        })),
      })),
    );
  } catch (error) {
    console.error("GET /api/products failed", error);
    return NextResponse.json(
      { error: "Failed to load products" },
      { status: 500 },
    );
  }
}
