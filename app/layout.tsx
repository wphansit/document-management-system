import type { Metadata } from "next";
import "@fontsource/noto-sans-thai/400.css";
import "@fontsource/noto-sans-thai/600.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "คลังเอกสารองค์กร",
  description: "Document Management System",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th">
      <body>
        <a className="skip" href="#content">ข้ามไปยังเนื้อหา</a>
        {children}
      </body>
    </html>
  );
}
