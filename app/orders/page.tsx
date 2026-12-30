import type { Metadata } from "next";
import { Suspense } from "react";
import { OrderList } from "./order-list";

export const metadata: Metadata = { title: "Orders" };

export default function OrdersPage() {
  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Orders</h1>
      <Suspense>
        <OrderList />
      </Suspense>
    </>
  );
}
