import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2",
  {
    variants: {
      variant: {
        default: "border-transparent bg-blue-600 text-white shadow shadow-blue-500/10",
        secondary: "border-transparent bg-white/10 text-slate-300",
        destructive: "border-transparent bg-red-500/20 border border-red-500/30 text-red-400 animate-soft-pulse",
        critical: "border-transparent bg-rose-600/30 border border-rose-500 text-rose-300 animate-pulse font-bold shadow-[0_0_10px_rgba(244,63,94,0.3)]",
        warning: "border-transparent bg-amber-500/20 border border-amber-500/30 text-amber-400",
        success: "border-transparent bg-emerald-500/20 border border-emerald-500/30 text-emerald-400",
        outline: "text-slate-300 border border-white/10",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
