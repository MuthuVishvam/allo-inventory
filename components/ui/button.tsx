import * as React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "default" | "outline" | "secondary" | "destructive" | "ghost";
  loading?: boolean;
};

export function Button({
  className,
  variant = "default",
  loading = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  const variants = {
    default: "bg-teal-600 text-white shadow-sm hover:bg-teal-700",
    outline: "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
    secondary: "bg-slate-100 text-slate-800 hover:bg-slate-200",
    destructive: "bg-red-600 text-white hover:bg-red-700",
    ghost: "text-slate-700 hover:bg-slate-100",
  };

  return (
    <button
      className={cn(
        "inline-flex h-10 items-center justify-center gap-2 rounded-md px-4 text-sm font-medium transition disabled:pointer-events-none disabled:opacity-50",
        variants[variant],
        className,
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
      {children}
    </button>
  );
}
