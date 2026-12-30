import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function Input({ className, ...props }: ComponentProps<"input">) {
  return (
    <input
      data-slot="input"
      className={cn(
        "h-11 w-full min-w-0 rounded-full border-[1.5px] border-input bg-card px-3 focus-visible:outline-3 focus-visible:outline-offset-2 disabled:opacity-60",
        className,
      )}
      {...props}
    />
  );
}
