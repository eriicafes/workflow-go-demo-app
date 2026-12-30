import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { OrderTracker } from "./order-tracker";

export const metadata: Metadata = { title: "Track order" };

export default function OrderPage({ params }: PageProps<"/orders/[id]">) {
  return (
    <>
      <Link href="/orders" className="mb-5 inline-block text-muted-foreground underline-offset-4 hover:underline">
        ← All orders
      </Link>
      <Suspense fallback={<p className="text-muted-foreground">Loading order…</p>}>
        {params.then(({ id }) => (
          <OrderTracker key={id} id={id} />
        ))}
      </Suspense>
    </>
  );
}
