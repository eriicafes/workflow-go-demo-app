import type { ReactNode } from "react";
import { Art } from "@/components/art";
import type { Order } from "@/lib/orders";
import { artOf } from "@/lib/products";

// ShippingLabel is white paper in both themes.
export function ShippingLabel({ order }: { order: Order }) {
  const { receipt } = order;
  return (
    <aside aria-label="Order details" className="rounded-md bg-white p-3 text-ink">
      <Art name={artOf(order.item)} className="aspect-auto h-36 rounded-xs [&_svg]:h-32" />
      <dl className="mt-3">
        <Field name="Placed">
          {new Date(order.createdAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}
        </Field>
        <Field name="Order">
          <Code>{order.id}</Code>
        </Field>
        {receipt?.paymentId && (
          <Field name="Payment">
            <Code>{receipt.paymentId}</Code>
          </Field>
        )}
        {receipt?.tracking && (
          <Field name="Tracking">
            <Barcode value={receipt.tracking} />
            <Code>{receipt.tracking}</Code>
          </Field>
        )}
      </dl>
      {receipt && !receipt.approved && (
        <p className="mx-auto mt-1 mb-3 w-fit -rotate-4 rounded-md border-3 border-stamp px-4 py-0.5 text-xl font-bold text-stamp">
          Not shipped
        </p>
      )}
    </aside>
  );
}

function Field({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="border-t-2 border-ink pt-2 pb-3">
      <dt className="text-sm font-semibold">{name}</dt>
      <dd>{children}</dd>
    </div>
  );
}

function Code({ children }: { children: ReactNode }) {
  return <code className="text-[0.8125rem] wrap-anywhere">{children}</code>;
}

// Barcode draws a decorative barcode from the characters of value.
function Barcode({ value }: { value: string }) {
  const bars: { x: number; width: number }[] = [];
  let x = 0;
  for (const character of value) {
    const width = 1 + (character.charCodeAt(0) % 4);
    bars.push({ x, width });
    x += width + 2;
  }
  return (
    <svg viewBox={`0 0 ${x} 40`} preserveAspectRatio="none" aria-hidden="true" className="my-1.5 h-14 w-full">
      {bars.map((bar) => (
        <rect key={bar.x} x={bar.x} width={bar.width} height="40" />
      ))}
    </svg>
  );
}
