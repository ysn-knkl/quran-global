import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kur'an-ı Kerim",
  description: "Sureleri okuyun, Türkçe meal dinleyin ve Arapça meal dinleyin.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="tr" className="h-full">
      <body className="min-h-full" suppressHydrationWarning>
        <Navbar />
        <main className="mx-auto min-h-[calc(100vh-73px)] max-w-6xl px-4 py-8">{children}</main>
      </body>
    </html>
  );
}
