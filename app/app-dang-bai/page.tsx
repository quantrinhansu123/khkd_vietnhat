import type { Metadata } from "next";
import BusinessApps from "@/components/BusinessApps";

export const metadata: Metadata = { title: "App kinh doanh · Việt Nhật IPT 2027" };

export default function AutoPostPage() {
  return <BusinessApps />;
}
