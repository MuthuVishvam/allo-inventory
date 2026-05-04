import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type ReservationStatus = "PENDING" | "CONFIRMED" | "RELEASED" | "EXPIRED";

export function StatusBadge({
  status,
  className,
}: {
  status: ReservationStatus;
  className?: string;
}) {
  const styles = {
    PENDING: "border-amber-200 bg-amber-50 text-amber-700",
    CONFIRMED: "border-emerald-200 bg-emerald-50 text-emerald-700",
    RELEASED: "border-slate-200 bg-slate-100 text-slate-600",
    EXPIRED: "border-red-200 bg-red-50 text-red-700",
  };

  return <Badge className={cn("whitespace-nowrap", styles[status], className)}>{status}</Badge>;
}

export function StockBadge({ availableStock }: { availableStock: number }) {
  if (availableStock <= 0) {
    return <Badge className="whitespace-nowrap border-slate-200 bg-slate-100 text-slate-600">Out of Stock</Badge>;
  }

  if (availableStock < 10) {
    return <Badge className="whitespace-nowrap border-amber-200 bg-amber-50 text-amber-700">Low Stock</Badge>;
  }

  return <Badge className="whitespace-nowrap border-emerald-200 bg-emerald-50 text-emerald-700">In Stock</Badge>;
}
