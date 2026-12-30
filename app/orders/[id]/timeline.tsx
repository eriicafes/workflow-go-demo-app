import { cn } from "@/lib/utils";

const setback = /timed out|No approval|declined|failed|Released|Refunded/;

// Timeline lists the lines of an order. While the order is active, its last
// line is the one in progress.
export function Timeline({ lines, active }: { lines: string[]; active: boolean }) {
  return (
    <ol aria-live="polite">
      {lines.map((line, index) => {
        const last = index === lines.length - 1;
        const current = active && last;
        return (
          <li key={index} className="relative pb-6 pl-9 text-lg motion-safe:animate-arrive">
            {!last && <span aria-hidden="true" className="absolute top-3 -bottom-3 left-1.75 w-0.5 bg-border" />}
            <span
              aria-hidden="true"
              className={cn(
                "absolute top-1.5 left-0 size-4 rounded-full bg-success",
                setback.test(line) && "border-3 border-destructive bg-background",
                current && "border-0 bg-tape motion-safe:animate-beacon",
              )}
            />
            <span className={cn(current && "font-semibold")}>{line}</span>
          </li>
        );
      })}
    </ol>
  );
}
