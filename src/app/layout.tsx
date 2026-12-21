import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "مکی | شیرینی خانگی",
  description: "سفارش شیرینی‌های خانگی مکی در تهران و اطراف"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fa" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
