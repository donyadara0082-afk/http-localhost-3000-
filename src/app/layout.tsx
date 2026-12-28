import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ماری | فروشگاه آنلاین شیرینی",
  description: "سفارش آنلاین شیرینی‌های خانگی ماری در تهران و اطراف"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fa" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
