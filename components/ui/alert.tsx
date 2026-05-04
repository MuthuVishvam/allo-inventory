import * as React from "react";
import { cn } from "@/lib/utils";

export function Alert({
  className,
  variant = "default",
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { variant?: "default" | "destructive" | "success" }) {
  return (
    <div
      className={cn(
        "rounded-lg border p-4 text-sm",
        variant === "destructive" && "border-red-200 bg-red-50 text-red-700",
        variant === "success" && "border-emerald-200 bg-emerald-50 text-emerald-800",
        variant === "default" && "border-slate-200 bg-white text-slate-700",
        className,
      )}
      {...props}
    />
  );
}
