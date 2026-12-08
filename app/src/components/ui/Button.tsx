import type { ButtonHTMLAttributes } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
}

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  disabled,
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      disabled={disabled || loading}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full font-medium transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900 disabled:pointer-events-none disabled:opacity-50",
        variant === "primary" &&
          "bg-stone-900 text-white shadow-sm hover:bg-stone-800 active:scale-[0.99]",
        variant === "secondary" &&
          "bg-amber-700 text-white shadow-sm hover:bg-amber-800 active:scale-[0.99]",
        variant === "outline" &&
          "border border-stone-300 bg-white text-stone-900 hover:border-stone-400 hover:bg-stone-50",
        variant === "ghost" && "text-stone-700 hover:bg-stone-100 hover:text-stone-900",
        variant === "danger" &&
          "bg-rose-600 text-white shadow-sm hover:bg-rose-700 active:scale-[0.99]",
        size === "sm" && "px-3.5 py-1.5 text-xs",
        size === "md" && "px-5 py-2.5 text-sm",
        size === "lg" && "px-7 py-3.5 text-sm",
        className
      )}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}
