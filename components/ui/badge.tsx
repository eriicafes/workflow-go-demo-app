import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center rounded-full border-[1.5px] px-3 py-0.5 text-sm font-semibold whitespace-nowrap",
  {
    variants: {
      variant: {
        tape: "border-tape bg-tape text-ink",
        success: "border-success text-success",
        destructive: "border-destructive text-destructive",
      },
    },
    defaultVariants: { variant: "tape" },
  },
);

export type BadgeProps = ComponentProps<"span"> & VariantProps<typeof badgeVariants>;

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span data-slot="badge" className={cn(badgeVariants({ variant }), className)} {...props} />;
}
