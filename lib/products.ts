export type Product = {
  name: string;
  description: string;
  art: "gopher" | "mug" | "tote" | "stickers";
};

export const products: Product[] = [
  {
    name: "Gopher plush",
    description: "Soft, blue and very good at concurrency.",
    art: "gopher",
  },
  {
    name: "Enamel mug",
    description: "Survives drops, restarts and Monday mornings.",
    art: "mug",
  },
  {
    name: "Canvas tote",
    description: "Carries your state from one place to the next.",
    art: "tote",
  },
  {
    name: "Sticker sheet",
    description: "Six stickers. Apply each one exactly once.",
    art: "stickers",
  },
];

export const artOf = (item: string) =>
  products.find((product) => product.name === item)?.art ?? "parcel";
