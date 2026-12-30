"use client";

import Link from "next/link";
import { parseAsStringLiteral, useQueryState } from "nuqs";
import { useEffect, useState } from "react";
import { Art } from "@/components/art";
import { StatusBadge } from "@/components/status-badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { poll, request } from "@/lib/api";
import { isActive, type Order, orderTitle } from "@/lib/orders";
import { artOf } from "@/lib/products";

const filters = {
  all: { label: "All", query: "" },
  active: { label: "In progress", query: "?status=pending&status=running" },
  finished: { label: "Finished", query: "?status=completed" },
  failed: { label: "Failed", query: "?status=failed&status=cancelled" },
};
type Filter = keyof typeof filters;
const names = Object.keys(filters) as Filter[];

export function OrderList() {
  const [filter, setFilter] = useQueryState(
    "status",
    parseAsStringLiteral(names).withDefault("all").withOptions({ history: "push" }),
  );
  return (
    <>
      <div className="my-6 flex flex-wrap gap-2" role="group" aria-label="Filter orders by status">
        {names.map((name) => (
          <Button
            key={name}
            variant="outline"
            size="sm"
            aria-pressed={name === filter}
            onClick={() => setFilter(name)}
          >
            {filters[name].label}
          </Button>
        ))}
      </div>
      <OrderRows key={filter} filter={filter} />
    </>
  );
}

function OrderRows({ filter }: { filter: Filter }) {
  const [orders, setOrders] = useState<Order[]>();
  const [error, setError] = useState<string>();

  // Load the orders, and again every 3 seconds while any is in progress.
  useEffect(() => {
    const abort = new AbortController();
    const { signal } = abort;

    async function load() {
      const orders = await request<Order[]>("GET", `/api/orders${filters[filter].query}`, { signal });
      setOrders(orders);
      setError(undefined);
      return !orders.some(isActive);
    }

    poll(load, { delay: 3000, signal, onError: setError });
    return () => abort.abort();
  }, [filter]);

  const alert = error && <p role="alert" className="mb-4 text-destructive">{error}</p>;
  if (!orders) return alert || <p className="text-muted-foreground">Loading orders…</p>;
  if (orders.length === 0) {
    return (
      <Card className="items-center gap-4 py-12">
        <Art name="parcel" className="w-32" />
        <p>{filter === "all" ? "No orders yet." : "No orders with this status."}</p>
        <Link href="/" className={buttonVariants()}>
          Go to the shop
        </Link>
      </Card>
    );
  }
  return (
    <>
      {alert}
      <Card className="p-0">
        <ul className="divide-y">
          {orders.map((order) => (
            <li key={order.id} className="group">
              <Link
                href={`/orders/${order.id}`}
                className="flex items-center gap-4 p-3 group-first:rounded-t-xl group-last:rounded-b-xl hover:bg-accent focus-visible:outline-3 focus-visible:-outline-offset-3"
              >
                <Art name={artOf(order.item)} className="w-14 shrink-0" />
                <div className="min-w-0 grow sm:flex sm:items-center sm:justify-between sm:gap-4">
                  <p className="font-semibold wrap-anywhere">{orderTitle(order)}</p>
                  <time dateTime={order.createdAt} className="text-sm text-muted-foreground">
                    {new Date(order.createdAt).toLocaleString(undefined, {
                      month: "short",
                      day: "numeric",
                      hour: "numeric",
                      minute: "2-digit",
                    })}
                  </time>
                </div>
                <div className="flex justify-end sm:w-28">
                  <StatusBadge order={order} />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}
