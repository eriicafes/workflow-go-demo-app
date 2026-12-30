"use client";

import { useRouter } from "next/navigation";
import { type SubmitEvent, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { request } from "@/lib/api";

export function OrderForm({ item }: { item: string }) {
  const router = useRouter();
  const [error, setError] = useState<string>();
  const [placing, startPlacing] = useTransition();

  function placeOrder(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const quantity = Number(new FormData(event.currentTarget).get("quantity"));
    setError(undefined);
    startPlacing(async () => {
      try {
        const order = await request<{ id: string }>("POST", "/api/orders", {
          body: { item, quantity },
        });
        router.push(`/orders/${order.id}`);
      } catch (error) {
        setError(error instanceof Error ? error.message : String(error));
      }
    });
  }

  return (
    <form onSubmit={placeOrder} className="grid grid-cols-[4.5rem_1fr] gap-2">
      <Input
        name="quantity"
        type="number"
        aria-label={`Quantity of ${item}`}
        min={1}
        max={100}
        defaultValue={1}
        required
        className="text-center"
      />
      <Button disabled={placing}>{placing ? "Placing…" : "Place order"}</Button>
      {error && <p role="alert" className="col-span-2 text-destructive">{error}</p>}
    </form>
  );
}
