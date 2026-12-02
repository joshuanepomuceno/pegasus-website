import { products } from "@/content/products";
import { pageMetadata } from "@/lib/metadata";
import { ProductPage } from "@/components/sections/product-page";

const product = products.hephaestus;

export const metadata = pageMetadata({
  title: product.page.title,
  description: product.page.description,
  path: product.href,
});

export default function Page() {
  return <ProductPage product={product} />;
}
