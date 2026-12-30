export type Order = {
  id: string;
  item: string;
  quantity: string;
  status: "pending" | "running" | "completed" | "failed" | "cancelled";
  createdAt: string;
  receipt?: { approved: boolean; paymentId?: string; tracking?: string };
  error?: string;
};

export const isActive = (order: Order) =>
  order.status === "pending" || order.status === "running";

export const orderTitle = (order: Order) =>
  order.item ? `${order.quantity} × ${order.item}` : "Order";
