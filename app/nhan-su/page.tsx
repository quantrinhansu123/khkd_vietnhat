import type { Metadata } from "next";
import Personnel from "@/components/Personnel";

export const metadata: Metadata = { title: "Nhân sự · Việt Nhật IPT 2027" };

export default function PersonnelPage() {
  return <Personnel />;
}
