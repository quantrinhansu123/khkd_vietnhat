import type { Metadata } from "next";
import { Be_Vietnam_Pro, Literata } from "next/font/google";
import SiteHeader from "@/components/SiteHeader";
import TabNav from "@/components/TabNav";
import "./globals.css";

const sans = Be_Vietnam_Pro({
  subsets: ["vietnamese", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const display = Literata({
  subsets: ["vietnamese", "latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Việt Nhật IPT · SWOT – BSC 2027",
  description: "Kế hoạch doanh nghiệp 2027 | Việt Nhật IPT",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className={`${sans.variable} ${display.variable}`}>
      <body>
        <SiteHeader />
        <TabNav />
        <main>{children}</main>
        <footer>
          Biểu mẫu minh họa 2027 • Chỉ tiêu và SWOT cần xác nhận bằng dữ liệu
          doanh nghiệp.
        </footer>
      </body>
    </html>
  );
}
