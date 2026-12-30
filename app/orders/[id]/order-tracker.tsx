"use client";

import { useEffect, useState } from "react";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { poll, request } from "@/lib/api";
import { isActive, type Order, orderTitle } from "@/lib/orders";
import { ShippingLabel } from "./shipping-label";
import { Timeline } from "./timeline";

export function OrderTracker({ id }: { id: string }) {
  const [order, setOrder] = useState<Order>();
  const [lines, setLines] = useState<string[]>([]);
  const [error, setError] = useState<string>();
  const [decisionError, setDecisionError] = useState<string>();
  const [decided, setDecided] = useState(false);

  useEffect(() => {
    const abort = new AbortController();
    const { signal } = abort;

    async function follow() {
      const order = await request<Order>("GET", `/api/orders/${id}`, { signal });
      setOrder(order);
      setError(undefined);
      // The stream replays from its first line and ends with the order, or
      // early when the route reaches its time limit or the World restarts.
      await readLines(`/api/orders/${id}/progress`, signal, (lines) =>
        setLines((shown) => (lines.length < shown.length ? shown : lines)),
      );
      return !isActive(order);
    }

    // The run finishes just after its stream ends.
    poll(follow, { delay: 500, signal, onError: setError });
    return () => abort.abort();
  }, [id]);

  async function decide(approved: boolean) {
    setDecisionError(undefined);
    setDecided(true);
    try {
      await request("POST", `/api/orders/${id}/approval`, { body: { approved } });
    } catch (error) {
      setDecided(false);
      setDecisionError(error instanceof Error ? error.message : String(error));
    }
  }

  if (!order) {
    return error ? (
      <p role="alert" className="text-destructive">
        {error}
      </p>
    ) : (
      <p className="text-muted-foreground">Loading order…</p>
    );
  }
  const active = isActive(order);
  const waiting = active && !decided && lines.at(-1) === "Waiting for approval";
  return (
    <>
      <div className="mb-8 flex flex-wrap items-center gap-x-4 gap-y-3">
        <h1 className="min-w-0 text-3xl font-bold tracking-tight sm:text-4xl wrap-anywhere">{orderTitle(order)}</h1>
        <StatusBadge order={order} />
      </div>
      <div className="grid items-start gap-x-12 gap-y-8 md:grid-cols-[minmax(0,1fr)_21rem]">
        <section aria-label="Progress">
          <Timeline lines={lines} active={active} />
          {waiting && (
            <Card className="bg-tape p-5 text-ink">
              <CardTitle>Approve this order?</CardTitle>
              <p className="mt-1 mb-4">The workflow is paused until you decide, for up to 10 minutes.</p>
              <div className="flex gap-2">
                <Button variant="ink" onClick={() => decide(true)}>
                  Approve
                </Button>
                <Button variant="ink-outline" onClick={() => decide(false)}>
                  Decline
                </Button>
              </div>
            </Card>
          )}
          {(decisionError ?? error ?? order.error) && (
            <p role="alert" className="text-destructive">
              {decisionError ?? error ?? order.error}
            </p>
          )}
        </section>
        <ShippingLabel order={order} />
      </div>
    </>
  );
}

// readLines calls onLines with every line read so far, until the response ends.
async function readLines(url: string, signal: AbortSignal, onLines: (lines: string[]) => void) {
  const response = await fetch(url, { signal });
  if (!response.ok || !response.body) throw new Error("Could not read the progress");
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let text = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return;
    text += value;
    onLines(text.split("\n").slice(0, -1));
  }
}
