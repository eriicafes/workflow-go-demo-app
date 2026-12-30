import { Art } from "@/components/art";
import { Card, CardDescription, CardFooter, CardTitle } from "@/components/ui/card";
import { products } from "@/lib/products";
import { OrderForm } from "./order-form";

export default function ShopPage() {
  return (
    <>
      <div className="pt-6 pb-10">
        <h1 className="max-w-4xl text-4xl leading-none font-bold tracking-tighter text-balance sm:text-6xl lg:text-7xl">
          Goods that arrive, even if the server doesn’t.
        </h1>
        <p className="mt-5 max-w-2xl text-lg text-muted-foreground">
          Every order is a durable workflow written in Go. It waits for your
          approval, retries a failed payment, and picks up where it left off
          after a restart.
        </p>
      </div>
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((product) => (
          <li key={product.name} className="grid">
            <Card className="group">
              <Art
                name={product.art}
                className="[&_svg]:transition-transform group-hover:[&_svg]:scale-105 motion-safe:group-hover:[&_svg]:-rotate-4"
              />
              <CardTitle className="mx-1.5 mt-4 mb-1">{product.name}</CardTitle>
              <CardDescription className="mx-1.5 mb-5">{product.description}</CardDescription>
              <CardFooter>
                <OrderForm item={product.name} />
              </CardFooter>
            </Card>
          </li>
        ))}
      </ul>
    </>
  );
}
