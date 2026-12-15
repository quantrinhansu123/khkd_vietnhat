import type { Metadata } from "next";
import Products from "@/components/Products";

export const metadata: Metadata = { title: "Sản phẩm · Việt Nhật IPT 2027" };

export default function ProductsPage() {
  return <Products />;
}
