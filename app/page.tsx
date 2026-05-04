"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { PackageCheck } from "lucide-react";
import { createReservation, getProducts, type ProductWithInventory } from "@/lib/api";
import { reserveFormSchema } from "@/lib/schemas";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { StockBadge } from "@/components/status-badge";

type SelectedWarehouse = {
  product: ProductWithInventory;
  inventory: ProductWithInventory["inventory"][number];
};

export default function ProductDashboard() {
  const router = useRouter();
  const [products, setProducts] = useState<ProductWithInventory[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<SelectedWarehouse | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [formError, setFormError] = useState("");
  const [apiError, setApiError] = useState("");
  const [reserving, setReserving] = useState(false);

  async function loadProducts(showLoading = false) {
    try {
      if (showLoading) {
        setLoading(true);
      }
      const data = await getProducts();
      setProducts(data);
    } catch {
      toast.error("Unable to load inventory");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void Promise.resolve().then(() => loadProducts(true));
    const interval = window.setInterval(() => loadProducts(), 30_000);
    return () => window.clearInterval(interval);
  }, []);

  const selectedAvailable = selected?.inventory.availableStock ?? 0;
  const quantitySchema = useMemo(
    () =>
      reserveFormSchema.refine((value) => value.quantity <= selectedAvailable, {
        path: ["quantity"],
        message: `Maximum available quantity is ${selectedAvailable}`,
      }),
    [selectedAvailable],
  );

  function openReserve(product: ProductWithInventory, inventory: ProductWithInventory["inventory"][number]) {
    setSelected({ product, inventory });
    setQuantity(1);
    setFormError("");
    setApiError("");
  }

  async function submitReservation(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected) {
      return;
    }

    const parsed = quantitySchema.safeParse({ quantity });
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? "Enter a valid quantity");
      return;
    }

    setReserving(true);
    setFormError("");
    setApiError("");

    try {
      const idempotencyKey = crypto.randomUUID();
      const response = await createReservation(
        {
          productId: selected.product.id,
          warehouseId: selected.inventory.warehouseId,
          quantity: parsed.data.quantity,
        },
        idempotencyKey,
      );
      toast.success("Stock reserved for checkout");
      router.push(`/reservation/${response.reservation.id}`);
    } catch (error) {
      const apiError = error as { status?: number; message?: string };
      if (apiError.status === 409) {
        setApiError("Not enough stock available");
      } else {
        toast.error(apiError.message ?? "Reservation failed");
      }
      await loadProducts();
    } finally {
      setReserving(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-teal-600 text-white">
              <PackageCheck className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-semibold tracking-tight">Allo Health</h1>
              <p className="text-sm text-slate-500">Inventory Management</p>
            </div>
          </div>
          <Badge className="border-teal-200 bg-teal-50 text-teal-700">Live stock</Badge>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {loading ? (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {[0, 1, 2, 3].map((item) => (
              <Card key={item}>
                <Skeleton className="h-44 rounded-b-none" />
                <CardHeader>
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="mt-2 h-4 w-24" />
                </CardHeader>
                <CardContent className="space-y-3">
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {products.map((product) => (
              <Card key={product.id} className="overflow-hidden">
                <div className="relative h-44 bg-slate-100">
                  <Image
                    src={product.imageUrl}
                    alt={product.name}
                    fill
                    sizes="(min-width: 1536px) 25vw, (min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw"
                    className="object-cover"
                  />
                </div>
                <CardHeader className="space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="text-lg font-semibold leading-tight">{product.name}</h2>
                    <Badge className="border-slate-200 bg-slate-100 text-slate-600">{product.sku}</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-[minmax(0,1fr)_4.5rem_5.5rem] gap-3 px-1 text-xs font-medium uppercase text-slate-500">
                    <span>Warehouse</span>
                    <span className="text-right">Available</span>
                    <span className="text-right">Action</span>
                  </div>
                  <div className="space-y-2">
                    {product.inventory.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-lg border border-slate-200 bg-white p-3"
                      >
                        <div className="grid grid-cols-[minmax(0,1fr)_4.5rem_5.5rem] items-center gap-3">
                          <div className="min-w-0">
                            <div className="break-words text-sm font-medium leading-snug text-slate-800">
                              {item.warehouseName}
                            </div>
                            {item.warehouseLocation ? (
                              <div className="mt-0.5 break-words text-xs text-slate-500">
                                {item.warehouseLocation}
                              </div>
                            ) : null}
                          </div>
                          <div className="text-right text-sm font-semibold tabular-nums">
                            {item.availableStock}
                          </div>
                          <Button
                            className="h-8 w-full px-2 text-xs"
                            disabled={item.availableStock === 0}
                            onClick={() => openReserve(product, item)}
                          >
                            Reserve
                          </Button>
                        </div>
                        <div className="mt-2 flex justify-end">
                          <StockBadge availableStock={item.availableStock} />
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      <Dialog open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reserve stock</DialogTitle>
            <DialogDescription>
              {selected?.product.name} from {selected?.inventory.warehouseName}
            </DialogDescription>
          </DialogHeader>
          <form className="mt-5 space-y-4" onSubmit={submitReservation}>
            {apiError ? <Alert variant="destructive">{apiError}</Alert> : null}
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700" htmlFor="quantity">
                Quantity
              </label>
              <Input
                id="quantity"
                min={1}
                max={selectedAvailable}
                type="number"
                value={quantity}
                onChange={(event) => setQuantity(Number(event.target.value))}
              />
              <p className="text-xs text-slate-500">{selectedAvailable} unit(s) available</p>
              {formError ? <p className="text-sm text-red-600">{formError}</p> : null}
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setSelected(null)}>
                Cancel
              </Button>
              <Button type="submit" loading={reserving}>
                Create reservation
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </main>
  );
}
