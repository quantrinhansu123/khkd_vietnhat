import type { Metadata } from "next";
import Quotes from "@/components/Quotes";

export const metadata: Metadata = { title: "Báo giá · Việt Nhật IPT 2027" };

export default function QuotesPage() {
  return <Quotes />;
}
