import { Badge, type BadgeProps } from "@/components/ui/badge";
import type { Order } from "@/lib/orders";

const statuses: Record<Order["status"], { label: string; variant: BadgeProps["variant"] }> = {
  pending: { label: "In progress", variant: "tape" },
  running: { label: "In progress", variant: "tape" },
  completed: { label: "Finished", variant: "success" },
  failed: { label: "Failed", variant: "destructive" },
  cancelled: { label: "Cancelled", variant: "destructive" },
};

export function StatusBadge({ order }: { order: Order }) {
  const { label, variant } = statuses[order.status];
  return <Badge variant={variant}>{label}</Badge>;
}
