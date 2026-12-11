import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold [&_svg]:size-3.5", {
  variants: {
    variant: {
      default: "bg-secondary text-secondary-foreground",
      outline: "border text-muted-foreground",
      success: "bg-success/12 text-success dark:bg-success/20 dark:text-green-300",
      danger: "bg-danger/10 text-danger dark:bg-danger/20 dark:text-red-300",
      teal: "bg-teal/12 text-cyan-700 dark:bg-teal/20 dark:text-cyan-300",
    },
  },
  defaultVariants: { variant: "default" },
});

export function Badge({ className, variant, ...props }: React.HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
