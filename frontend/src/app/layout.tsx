import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PDF2JSON Local AI Extractor",
  description: "ระบบสกัดข้อมูลจากเอกสาร PDF สู่โครงสร้าง JSON ด้วยเทคโนโลยี AI แบบโลคอล",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th">
      <body>{children}</body>
    </html>
  );
}
